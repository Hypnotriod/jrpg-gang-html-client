import { delay, inject, injectable, singleton } from 'tsyringe';
import ServerCommunicatorService, { ServerCommunicatorHandler } from '../../service/ServerCommunicatorService';
import Component from '../Component';
import { QuestsActionData, QuestsStatusData, Response, ResponseStatus } from '../../dto/responces';
import { component } from '../decorator/decorator';
import { BUTTON_CONFIGURATOR, CHECKBOX_FILTER_AVAILABLE, QUESTS_LIST_CONTAINER } from '../../constants/Components';
import Button from '../ui/button/Button';
import UnitConfigurator from '../unitconfigurator/UnitConfigurator';
import { RequestType } from '../../dto/requests';
import Quest from './Quest';
import { ActionType, GameQuestStatus, UnitQuestStatus } from '../../domain/domain';
import GameStateService from '../../service/GameStateService';
import { SoundName, SoundService } from '../../service/SoundService';
import { startLoaderAnimation, stopLoaderAnimation, timeout } from '../../utils/utils';
import Checkbox from '../ui/checkbox/Checkbox';

@injectable()
@singleton()
export default class Quests extends Component implements ServerCommunicatorHandler {
    @component(BUTTON_CONFIGURATOR)
    private readonly configuratorButton: Button;
    @component(CHECKBOX_FILTER_AVAILABLE)
    private readonly checkboxFilterAvailable: Checkbox;
    private quests: Quest[] = [];
    private questsStatus: QuestsStatusData;

    constructor(
        private readonly communicator: ServerCommunicatorService,
        @inject(delay(() => UnitConfigurator)) private readonly unitConfigurator: UnitConfigurator,
        private readonly state: GameStateService
    ) {
        super();
    }

    protected initialize(): void {
        this.configuratorButton.onClick = target => this.goToUnitConfig();
        this.communicator.subscribe([
            RequestType.QUESTS_STATUS,
            RequestType.QUEST_ACTION
        ], this);
        this.checkboxFilterAvailable.onChange = target => this.update(this.questsStatus);
    }


    public async show(): Promise<void> {
        startLoaderAnimation();
        this.communicator.sendMessage(RequestType.QUESTS_STATUS);
        await Promise.all([this.communicator.until(RequestType.QUESTS_STATUS), timeout(300)]);
        super.show();
        stopLoaderAnimation();
    }

    protected goToUnitConfig(): void {
        this.hide();
        this.unitConfigurator.show();
    }

    handleServerResponse(response: Response): void {
        if (response.status !== ResponseStatus.OK) {
            return;
        }
        switch (response.type) {
            case RequestType.QUESTS_STATUS:
                this.update(response.data as QuestsStatusData);
                break;
            case RequestType.QUEST_ACTION:
                const data = response.data as QuestsActionData;
                if (data.action.action === ActionType.COMPLETE) {
                    SoundService.play(SoundName.TREASURE);
                    SoundService.play(SoundName.QUEST_COMPLETE);
                }
                if (data.action.action === ActionType.ACTIVATE) {
                    SoundService.play(SoundName.PAGE_TURN);
                }
                this.communicator.sendMessage(RequestType.USER_STATUS);
                this.communicator.sendMessage(RequestType.QUESTS_STATUS);
                break;
        }
    }

    protected update(questsStatus: QuestsStatusData): void {
        this.questsStatus = questsStatus;
        const unit = this.state.userState.unit;
        const filter = this.checkboxFilterAvailable.checked;
        this.quests.forEach(quest => quest.destroy());
        this.quests = questsStatus.quests.quests
            .filter(quest => quest.status !== UnitQuestStatus.COMPLETED)
            .filter(q => !filter ||
                (q.status === UnitQuestStatus.INACTIVE && this.state.checkRequirements(unit, q.activation.requirements)) ||
                this.state.checkRequirements(unit, q.completion.requirements))
            .map(quest => this.createQuest(quest));
    }

    protected createQuest(status: GameQuestStatus): Quest {
        const unit = this.state.userState.unit;
        const quest: Quest = Quest.createQuest(this, QUESTS_LIST_CONTAINER)!;
        quest.update(status);
        quest.canApply = this.state.checkRequirements(unit, status.activation.requirements);
        quest.canComplete = this.state.checkRequirements(unit, status.completion.requirements);
        return quest;
    }

    handleConnectionLost(): void {
        this.hide();
    }

}