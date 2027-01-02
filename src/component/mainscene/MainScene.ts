import { injectable } from 'tsyringe';
import { ACHIEVEMENT_POPUP, AUTH_CONTAINER, GAME_CONTAINER, JOBS_CONTAINER, LOBBY_CONTAINER, LOGIN_CONTAINER, QUESTS_CONTAINER, UNIT_CONFIGURATOR_CONTAINER, BUTTON_FULLSCREEN, RULES_POPUP, TIPS_POPUP, BUTTON_RULES, LABEL_USER_NUMBER, RULES_POPUP_SHADOW, TIPS_POPUP_SHADOW, SETTINGS_POPUP_SHADOW, SETTINGS_POPUP, CUSTOMIZATION_POPUP, SETTINGS_ICON, SCALE_CONTAINER, QUEST_LOG, SCENARIO_POPUP } from '../../constants/Components';
import { AUTH_DESIGN, AUTH_STYLE, DUNGEON_DESIGN, GAME_DESIGN, GAME_STYLE, ITEM_ICON_DESIGN, JOBS_DESIGN, JOBS_STYLE, JOB_DESIGN, LOBBY_DESIGN, LOBBY_STYLE, LOGIN_DESIGN, LOGIN_STYLE, MERCENARY_DESIGN, QUESTS_DESIGN, QUESTS_STYLE, QUEST_DESIGN, ROOM_DESIGN, SHOP_ITEM_ICON_DESIGN, SPOT_CELL_DESIGN, SPOT_CELL_QUEUE_DESIGN as SPOT_CELL_QUEUE_DESIGN, UNIT_CONFIGURATOR_DESIGN, UNIT_CONFIGURATOR_STYLE, UPGRADE_DESIGN } from '../../constants/Resources';
import ResourceLoaderService, { RESOURCE_DESIGN } from '../../service/ResourceLoaderService';
import SceneSwitcherService from '../../service/SceneSwitcherService';
import Component from '../Component';
import GameScene from '../gamescene/GameScene';
import Jobs from '../jobs/Jobs';
import Lobby from '../lobby/Lobby';
import Login from '../login/Login';
import Auth from '../auth/Auth';
import UnitConfigurator from '../unitconfigurator/UnitConfigurator';
import ServerCommunicatorService, { ServerCommunicatorHandler } from '../../service/ServerCommunicatorService';
import { RequestType } from '../../dto/requests';
import GameStateService from '../../service/GameStateService';
import { Response, ResponseStatus, ServerStatusData } from '../../dto/responses';
import { SoundService } from '../../service/SoundService';
import Quests from '../quests/Quests';
import { component } from '../decorator/decorator';
import Button from '../ui/button/Button';
import { InstructionsPopup } from '../ui/popup/InstructionsPopup';
import Container from '../ui/container/Container';
import Label from '../ui/label/Label';
import { TipsPopup } from '../ui/popup/TipsPopup';
import { RESIZE_CONFIG } from '../../constants/Configuration';
import { AchievementPopup } from '../ui/popup/AchievementPopup';
import QuestLog from '../quests/QuestLog';
import { SettingsPopup } from '../ui/popup/SettingsPopup';
import isMobile from 'ismobilejs';
import { CustomizationPopup } from '../ui/popup/CustomizationPopup';
import { ScenarioPopup } from '../ui/popup/ScenarioPopup';

const LEAVE_ON_OUT_OF_FOCUS_TIMEOUT_MS: number = 10 * 60 * 1000;

@injectable()
export default class MainScene extends Component implements ServerCommunicatorHandler {
    @component(BUTTON_FULLSCREEN)
    private readonly buttonFullscreen: Button;
    @component(RULES_POPUP)
    private readonly rulesPopup: InstructionsPopup;
    @component(TIPS_POPUP)
    private readonly tipsPopup: TipsPopup;
    @component(BUTTON_RULES)
    private readonly buttonRules: Button;
    @component(LABEL_USER_NUMBER)
    private readonly labelUserNumber: Label;
    @component(RULES_POPUP_SHADOW)
    private readonly rulesPopupShadow: Container;
    @component(TIPS_POPUP_SHADOW)
    private readonly tipsPopupShadow: Container;
    @component(SETTINGS_POPUP_SHADOW)
    private readonly settingsPopupShadow: Container;
    @component(SETTINGS_POPUP)
    private readonly settingsPopup: SettingsPopup;
    @component(CUSTOMIZATION_POPUP)
    private readonly customizationPopup: CustomizationPopup;
    @component(SETTINGS_ICON)
    private readonly settingsIcon: Button;
    @component(SCALE_CONTAINER)
    private readonly scaleContainer: Container;
    @component(ACHIEVEMENT_POPUP)
    private readonly achievementPopup: AchievementPopup;
    @component(SCENARIO_POPUP)
    private readonly scenarioPopup: ScenarioPopup;
    @component(QUEST_LOG)
    private readonly questLog: QuestLog;

    private login: Login;
    private auth: Auth;
    private lobby: Lobby;
    private configurator: UnitConfigurator;
    private gameScene: GameScene;
    private jobs: Jobs;
    private quests: Quests;
    private blurTimeout: number = 0;
    private statusDataTimeout: number = 0;

    constructor(
        private readonly loaderService: ResourceLoaderService,
        private readonly sceneSwitcherService: SceneSwitcherService,
        private readonly communicator: ServerCommunicatorService,
        private readonly state: GameStateService) {
        super();
    }

    protected initialize(): void {
        this.hide();
        SoundService.initialize();
        this.initializeComponents().then(() => {
            this.login.tryToAutoLogin();
            this.show();
        });
        this.initializeFocusHandler();

        this.settingsPopup.shadow = this.settingsPopupShadow;
        this.tipsPopup.shadow = this.tipsPopupShadow;
        this.rulesPopup.shadow = this.rulesPopupShadow;
        this.customizationPopup.shadow = this.tipsPopupShadow;
        this.scenarioPopup.shadow = this.tipsPopupShadow;
        this.settingsPopup.hide();
        this.rulesPopup.hide();
        this.customizationPopup.hide();
        this.buttonFullscreen.onClick = target => this.toggleFullscreen();
        this.buttonRules.onClick = target => {
            !this.rulesPopup.visible ? this.rulesPopup.show() : this.rulesPopup.hide();
            this.settingsPopup.hide();
        }
        this.settingsIcon.onClick = target => {
            !this.settingsPopup.visible ? this.settingsPopup.show() : this.settingsPopup.hide();
            this.rulesPopup.hide();
        }
        this.communicator.subscribe([RequestType.SERVER_STATUS, RequestType.DELETE_ACCOUNT], this);
        this.communicator.sendMessage(RequestType.SERVER_STATUS);
        this.scaleContainer.resizeConfig = RESIZE_CONFIG;
        if (isMobile(window.navigator).any) {
            this.buttonFullscreen.hide();
        }
    }

    protected toggleFullscreen(): void {
        !document.fullscreenElement ?
            document.documentElement?.requestFullscreen?.() :
            document.exitFullscreen?.();
    }

    protected onServerStatus(data: ServerStatusData): void {
        this.state.usersNumber = data.usersNumber;
        this.updateStatusData();
    }

    protected updateStatusData(): void {
        clearTimeout(this.statusDataTimeout);
        if (this.visible) {
            this.labelUserNumber.htmlValue = `Ping ${this.communicator.ping}&nbsp;&nbsp;&nbsp; Players Online ${this.state.usersNumber}`;
            this.statusDataTimeout = window.setTimeout(() => this.updateStatusData(), 1000);
        }
    }

    public handleServerResponse(response: Response): void {
        if (response.status !== ResponseStatus.OK) { return; }
        switch (response.type) {
            case RequestType.SERVER_STATUS:
                this.onServerStatus(response.data as ServerStatusData);
                break;
            case RequestType.DELETE_ACCOUNT:
                sessionStorage.clear();
                this.communicator.close();
                this.state.userState.playerInfo.isGuest = true;
                alert('Your account has been deleted.');
                break;
        }
    }

    handleConnectionLost(): void { }

    protected async preloadResources(): Promise<void> {
        await this.loaderService.load(ROOM_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(DUNGEON_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(MERCENARY_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(UPGRADE_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(ITEM_ICON_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(SHOP_ITEM_ICON_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(SPOT_CELL_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(SPOT_CELL_QUEUE_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(JOB_DESIGN, RESOURCE_DESIGN);
        await this.loaderService.load(QUEST_DESIGN, RESOURCE_DESIGN);
    }

    protected async initializeComponents(): Promise<void> {
        await this.preloadResources();
        this.login = (await Component.instantiateHighOrderComponent(LOGIN_CONTAINER, LOGIN_DESIGN, LOGIN_STYLE, Login))!;
        this.auth = (await Component.instantiateHighOrderComponent(AUTH_CONTAINER, AUTH_DESIGN, AUTH_STYLE, Auth))!;
        this.lobby = (await Component.instantiateHighOrderComponent(LOBBY_CONTAINER, LOBBY_DESIGN, LOBBY_STYLE, Lobby))!;
        this.configurator = (await Component.instantiateHighOrderComponent(UNIT_CONFIGURATOR_CONTAINER, UNIT_CONFIGURATOR_DESIGN, UNIT_CONFIGURATOR_STYLE, UnitConfigurator))!;
        this.gameScene = (await Component.instantiateHighOrderComponent(GAME_CONTAINER, GAME_DESIGN, GAME_STYLE, GameScene))!;
        this.jobs = (await Component.instantiateHighOrderComponent(JOBS_CONTAINER, JOBS_DESIGN, JOBS_STYLE, Jobs))!;
        this.quests = (await Component.instantiateHighOrderComponent(QUESTS_CONTAINER, QUESTS_DESIGN, QUESTS_STYLE, Quests))!;
    }

    protected initializeFocusHandler() {
        window.addEventListener('blur', (event) => {
            this.blurTimeout = window.window.setTimeout(() => {
                if (!this.state.userState?.sessionId) return;
                this.communicator.sendMessage(RequestType.LEAVE);
                this.blurTimeout = -1;
                window.location.reload();
            }, LEAVE_ON_OUT_OF_FOCUS_TIMEOUT_MS);
        });
        window.addEventListener('focus', (event) => {
            this.blurTimeout === -1 && window.location.reload();
            this.blurTimeout && window.clearTimeout(this.blurTimeout);
            this.blurTimeout = 0;
        });
    }
}
