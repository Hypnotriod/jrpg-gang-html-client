import { injectable, singleton } from 'tsyringe';
import { BATTLEFIELD_CONTAINER, GAME_FLOW_CONTROLS_CONTAINER as FLOW_CONTROLS_CONTAINER, GAME_LOG, ITEM_DESCRIPTION_POPUP, LABEL_LOOT_COINS, LABEL_LOOT_RUBIES, UNITS_QUEUE_CONTAINER, UNIT_ITEMS_CONTAINER, DUNGEON_LOOT_POPUP, LEAVE_DUNGEON_POPUP, POPUP_SHADOW, LABEL_GAME_PHASE_INFO, GAME_CHAT } from '../../constants/Components';
import { ActionResultType, ActionType, ChatMessage, ChatState, GameEvent, GamePhase, GameUnitFaction, ItemType, Position, Weapon } from '../../domain/domain';
import { ChatMessageRequestData, RequestType } from '../../dto/requests';
import { ChatMessageData, ChatStateData, GameActionData, GameNextPhaseData, GameStateData, PlayerInfoData, Response, ResponseStatus, UserStateData, UserStatus } from '../../dto/responses';
import ActionService from '../../service/ActionService';
import GameStateService from '../../service/GameStateService';
import ServerCommunicatorService, { ServerCommunicatorHandler } from '../../service/ServerCommunicatorService';
import { MusicName, SoundName, SoundService } from '../../service/SoundService';
import { AchievementPopup } from '../ui/popup/AchievementPopup';
import { component } from '../decorator/decorator';
import Label from '../ui/label/Label';
import ObjectDescription from '../ui/popup/ObjectDescription';
import TextField from '../ui/textfield/TextField';
import UnitConfigurator from '../unitconfigurator/UnitConfigurator';
import GameBase from './GameBase';
import GameBattlefield from './GameBattlefield';
import GameFlowControls from './GameFlowControls';
import GameUnitItems from './GameUnitItems';
import GameUnitsQueue from './GameUnitsQueue';
import { DungeonLootPopup } from '../ui/popup/DungeonLootPopup';
import { LeaveDungeonPopup } from '../ui/popup/LeaveDungeonPopup';
import Container from '../ui/container/Container';
import { ACHIEVEMENT_IDS, SPOT_COMPLETE_UNIT_POSITIONS } from '../../constants/Configuration';
import { TipsPopup } from '../ui/popup/TipsPopup';
import { closeCombatTip, GameTipKey, rangeCombatTip } from '../../constants/Tips';
import GameLogRenderer from '../../service/GameLogRenderer';
import { Chat } from '../ui/chat/Chat';
import QuestLog from '../quests/QuestLog';
import { startLoaderAnimation, stopLoaderAnimation, timeout } from '../../utils/utils';
import { ScenarioPopup } from '../ui/popup/ScenarioPopup';

@injectable()
@singleton()
export default class GameScene extends GameBase implements ServerCommunicatorHandler {
    @component(GAME_LOG)
    private readonly gameLog: TextField;
    @component(ITEM_DESCRIPTION_POPUP)
    private readonly objectDescription: ObjectDescription;
    @component(UNITS_QUEUE_CONTAINER)
    private readonly unitsQueue: GameUnitsQueue;
    @component(UNIT_ITEMS_CONTAINER)
    private readonly unitItems: GameUnitItems;
    @component(FLOW_CONTROLS_CONTAINER)
    private readonly flowControls: GameFlowControls;
    @component(BATTLEFIELD_CONTAINER)
    private readonly battlefield: GameBattlefield;
    @component(LABEL_LOOT_COINS)
    protected readonly coinsLabel: Label;
    @component(LABEL_LOOT_RUBIES)
    protected readonly rubiesLabel: Label;
    @component(DUNGEON_LOOT_POPUP)
    private readonly dungeonLootPopup: DungeonLootPopup;
    @component(LEAVE_DUNGEON_POPUP)
    private readonly leaveDungeonPopup: LeaveDungeonPopup;
    @component(POPUP_SHADOW)
    private readonly popupShadow: Container;
    @component(LABEL_GAME_PHASE_INFO)
    private readonly gamePhaseInfoLabel: Label;
    @component(GAME_CHAT)
    private readonly gameChat: Chat;

    protected campfireFormation: { [key: number]: Position } = {};

    constructor(
        private readonly questLog: QuestLog,
        private readonly communicator: ServerCommunicatorService,
        private readonly configurator: UnitConfigurator,
        private readonly gameLogRenderer: GameLogRenderer,
        private readonly state: GameStateService,
        private readonly tips: TipsPopup,
        private readonly achievementPopup: AchievementPopup,
        private readonly scenarioPopup: ScenarioPopup,
        private readonly actionService: ActionService) {
        super(state, actionService);
    }

    protected initialize(): void {
        this.communicator.subscribe([
            RequestType.GAME_STATE,
            RequestType.USER_STATUS,
            RequestType.NEXT_GAME_PHASE,
            RequestType.GAME_ACTION,
            RequestType.PLAYER_INFO,
            RequestType.GAME_CHAT_MESSAGE,
            RequestType.GAME_CHAT_STATE,
        ], this);
        super.initialize();
        this.hide();
        this.objectDescription.hide();
        this.addHorizontalScroll(this.findChild(UNIT_ITEMS_CONTAINER)!, 78);
        this.unitItems.objectDescription = this.objectDescription;
        this.unitsQueue.objectDescription = this.objectDescription;
        this.battlefield.objectDescription = this.objectDescription;
        this.battlefield.unitItems = this.unitItems;
        this.gameLog.autoScroll = true;
        this.leaveDungeonPopup.shadow = this.popupShadow;
        this.flowControls.onLeave = () => this.onLeaveGame();
        this.flowControls.onRetreat = () => this.onRetreatGame();
        this.initChat();
    }

    protected initChat(): void {
        this.gameChat.onSendMessage(message => this.communicator.sendMessage(
            RequestType.GAME_CHAT_MESSAGE, { message } satisfies ChatMessageRequestData));
    }

    protected onRetreatGame(): void {
        this.leaveDungeonPopup.booty = undefined;
        this.leaveDungeonPopup.show();
        this.leaveDungeonPopup.onYes = () => {
            this.communicator.sendMessage(RequestType.LEAVE_GAME);
            this.communicator.sendMessage(RequestType.USER_STATUS);
            SoundService.play(SoundName.DOOR);
            SoundService.stop(SoundName.CAMPFIRE);
        }
    }

    protected onLeaveGame(): void {
        this.leaveDungeonPopup.booty = {
            coins: Math.round(this.state.gameState.state.booty.coins / this.allActors().length),
            ruby: Math.round((this.state.gameState.state.booty.ruby ?? 0) / this.allActors().length),
        };
        this.leaveDungeonPopup.show();
        this.leaveDungeonPopup.onYes = () => {
            this.communicator.sendMessage(RequestType.LEAVE_GAME);
            this.communicator.sendMessage(RequestType.USER_STATUS);
            SoundService.stop(SoundName.CAMPFIRE);
            SoundService.play(SoundName.DOOR);
            SoundService.play(SoundName.TREASURE, { delay: 0.2 });
        }
    }

    public handleServerResponse(response: Response): void {
        if (response.status !== ResponseStatus.OK) {
            SoundService.play(SoundName.DENIED);
            return;
        }
        switch (response.type) {
            case RequestType.GAME_STATE:
                this.state.gameState = this.modifyGameEvent((response.data as GameStateData).gameState);
                this.handleGameState();
                this.communicator.sendMessage(RequestType.GAME_CHAT_STATE);
                break;
            case RequestType.GAME_ACTION:
            case RequestType.NEXT_GAME_PHASE:
                const corpsesNumber = this.state.gameState?.spot.battlefield.corpses?.length ?? 0;
                this.state.gameState = this.modifyGameEvent((response.data as GameActionData).actionResult);
                this.handleGameAction();
                if (corpsesNumber < (this.state.gameState?.spot.battlefield.corpses?.length ?? 0)) {
                    SoundService.play(SoundName.DEATH);
                }
                break;
            case RequestType.PLAYER_INFO:
                this.state.playerInfo = (response.data as PlayerInfoData).playerInfo;
                this.handlePlayerInfo();
                this.updateGamePhaseInfo();
                this.manageTips();
                break;
            case RequestType.USER_STATUS:
                const status: UserStatus = (response.data as UserStateData).status;
                this.handleUserStatus(status);
                break;
            case RequestType.GAME_CHAT_MESSAGE:
                const message: ChatMessage = (response.data as ChatMessageData).message;
                this.gameChat.addChatMessage(message);
                break;
            case RequestType.GAME_CHAT_STATE:
                const chatState: ChatState = (response.data as ChatStateData).chat;
                this.gameChat.handleChatState(chatState);
                break;
        }
        this.battlefield.updateUnitsTurnOrder();
    }

    protected modifyGameEvent(data: GameEvent): GameEvent {
        if (data.nextPhase === GamePhase.SPOT_COMPLETE || data.nextPhase === GamePhase.SCENARIO_COMPLETE) {
            data.spot.battlefield.units.forEach((u, i) => {
                u.position = this.campfireFormation[u.uid!] ?? SPOT_COMPLETE_UNIT_POSITIONS[i];
                this.campfireFormation[u.uid!] = u.position;
            });
            data.spot.battlefield.corpses.forEach((u, i) => u.position = { x: -1, y: -1 });
            for (const x in data.spot.battlefield.matrix) {
                for (const y in data.spot.battlefield.matrix[x]) {
                    data.spot.battlefield.matrix[x][y].code = '';
                }
            }
            data.spot.battlefield.matrix[3][1].code = 'treasure';
            data.spot.battlefield.matrix[1][1].code = 'campfire';
        } else {
            this.campfireFormation = {};
        }
        return data;
    }

    public async show(): Promise<void> {
        startLoaderAnimation();
        this.communicator.sendMessage(RequestType.GAME_CHAT_STATE);
        this.unitItems.destroy();
        this.communicator.sendMessage(RequestType.GAME_STATE);
        this.communicator.sendMessage(RequestType.PLAYER_INFO);
        await Promise.all([this.communicator.until(RequestType.PLAYER_INFO), timeout(300)]);
        this.questLog.updateWithGameUnit(this.playersUnit());
        super.show();
        stopLoaderAnimation();
        if (this.state.gameState?.nextPhase === GamePhase.PREPARE_UNIT) {
            SoundService.play(SoundName.DOOR);
            SoundService.play(SoundName.BATTLE_START, { delay: 0.4 });
            this.scenarioPopup.showForNextSpot(this.state.gameState.spot.code, this.state.gameState.state.spotNumber);
        }
        SoundService.play(MusicName.DRONE_CAVE, { skipIfPlaying: true, loop: true });
        SoundService.stop(MusicName.DRONE_MAIN, { fade: 0.2 });
        if (this.state.gameState.nextPhase === GamePhase.PREPARE_UNIT) {
            const units = this.state.gameState.spot.battlefield.units;
            if (!this.playersUnit().achievements[ACHIEVEMENT_IDS.TRAINING_COMPLETED]) {
                this.tips.showTip(GameTipKey.COMBAT_PHASE);
            } else if (units.filter(u => u.faction === GameUnitFaction.PARTY).length > 1) {
                this.tips.showTip(GameTipKey.SWAP_PLACES);
            }
        }
    }

    public override hide(): void {
        super.hide();
        this.questLog.updateWithGameUnit(undefined);
    }

    public handleConnectionLost(): void {
        this.hide();
        this.destroy();
    }

    public destroy(): void {
        this.battlefield.destroy();
        this.gameLog.value = '';
        this.dungeonLootPopup.hide();
        this.leaveDungeonPopup.hide();
        this.flowControls.resetNextPhaseTicker();
    }

    protected handleGameState(): void {
        this.updatePlayerInfoFromGameState(this.state.gameState);
        this.unitItems.update(this.activeItemTypes(this.state.gameState.phase));
        this.battlefield.updateBattleField();
        this.unitsQueue.updateUnitsQueue();
        this.updateBooty();
        this.updateGamePhaseInfo();
        this.flowControls.update();
    }

    protected handleGameAction(): void {
        if (this.state.gameState.phase === GamePhase.SPOT_COMPLETE &&
            this.state.gameState.nextPhase === GamePhase.PREPARE_UNIT) {
            this.destroy();
            SoundService.play(SoundName.DOOR);
            SoundService.play(SoundName.BATTLE_START, { delay: 0.7 });
            this.scenarioPopup.showForNextSpot(this.state.gameState.spot.code, this.state.gameState.state.spotNumber);
        }
        if ((this.state.gameState.nextPhase === GamePhase.SPOT_COMPLETE ||
            this.state.gameState.nextPhase === GamePhase.SCENARIO_COMPLETE) &&
            this.state.gameState.spotCompleteResult?.booty) {
            this.dungeonLootPopup.booty = this.state.gameState.spotCompleteResult.booty;
            this.dungeonLootPopup.show();
        }
        this.updatePlayerInfoFromGameState(this.state.gameState);
        this.unitItems.update(this.activeItemTypes(this.state.gameState.nextPhase));
        this.unitsQueue.updateUnitsQueue();
        if (this.state.gameState.phase !== GamePhase.ACTION_COMPLETE ||
            this.state.gameState.phase !== this.state.gameState.nextPhase) {
            this.battlefield.updateBattleField();
            this.battlefield.updateActionTargets();
            this.battlefield.updateWithExperience();
        }
        this.updateBooty();
        this.updateGamePhaseInfo();
        this.flowControls.update();
        this.flowControls.timeoutAutoNextPhase();
        this.logAction();
        this.handleAchievements();
        this.handleGameActionSound();
        this.manageTips();
    }

    protected manageTips(): void {
        const playersUnit = this.playersUnit();
        if (!playersUnit) return;
        switch (this.state.gameState.nextPhase) {
            case GamePhase.SPOT_COMPLETE:
                if (playersUnit.state.health < playersUnit.stats.baseAttributes.health * 0.75) {
                    this.tips.showTip(GameTipKey.CONSUME_PROVISION_HEALTH);
                }
                if (playersUnit.state.mana < playersUnit.stats.baseAttributes.mana * 0.5) {
                    this.tips.showTip(GameTipKey.CONSUME_PROVISION_MANA);
                }
                if (playersUnit.state.stress) {
                    this.tips.showTip(GameTipKey.CONSUME_PROVISION_STRESS);
                }
                break;
            case GamePhase.SCENARIO_COMPLETE:
            case GamePhase.PREPARE_UNIT:
                break;
            default:
                if (!playersUnit.achievements[ACHIEVEMENT_IDS.TRAINING_COMPLETED]) {
                    this.tips.showTip(GameTipKey.TURN_ORDER);
                    this.tips.showTip(GameTipKey.ACTION_POINTS);
                    this.tips.showTip(GameTipKey.WAIT_SKIP);
                    this.tips.showTip(closeCombatTip(this.state.userState.unit.class!));
                    const units = this.state.gameState.spot.battlefield.units;
                    if (units.filter(u => u.uid !== playersUnit.uid).every(u => u.position.x > 1)) {
                        this.tips.showTip(rangeCombatTip(this.state.userState.unit.class!));
                    }
                }
        }
        if (this.isCurrentUnitTurn()) {
            if (playersUnit.state.stamina < playersUnit.stats.baseAttributes.stamina * 0.25) {
                this.tips.showTip(GameTipKey.LOW_STAMINA);
            }
            if (playersUnit.state.stamina === 0) {
                this.tips.showTip(GameTipKey.NO_STAMINA);
            }
            if (playersUnit.state.stress) {
                this.tips.showTip(GameTipKey.STRESSED);
            }
            if (playersUnit.state.health < playersUnit.stats.baseAttributes.health * 0.5) {
                this.tips.showTip(GameTipKey.LOW_HEALTH);
            }
            if (playersUnit.state.mana < playersUnit.stats.baseAttributes.mana * 0.25) {
                this.tips.showTip(GameTipKey.LOW_MANA);
            }
            if (playersUnit.damage?.some(d => d.bleeding)) {
                this.tips.showTip(GameTipKey.BLEEDING);
            }
            if (playersUnit.damage?.some(d => d.poison)) {
                this.tips.showTip(GameTipKey.POISONED);
            }
            if (playersUnit.inventory.armor?.some(a => a.durability && (a.wearout ?? 0) >= a.durability)) {
                this.tips.showTip(GameTipKey.BROKEN_GEAR);
            }
            if (playersUnit.inventory.weapon?.some(w => w.durability && (w.wearout ?? 0) >= w.durability)) {
                this.tips.showTip(GameTipKey.BROKEN_GEAR);
            }
        }
        if (playersUnit.state.isStunned) {
            this.tips.showTip(GameTipKey.STUNNED);
        }
        if (playersUnit.isDead) {
            this.tips.showTip(GameTipKey.DEFEATED);
        }
    }

    protected updateBooty(): void {
        this.coinsLabel.value = String(this.state.gameState.state.booty.coins);
        this.rubiesLabel.value = String(this.state.gameState.state.booty.ruby ?? 0);
    }

    protected updateGamePhaseInfo(): void {
        const infoIcon = '<img src="./assets/icons/info.png" style="height:24px; vertical-align: middle; padding-bottom: 4px;" />';
        if (this.playersUnit()?.isDead) {
            this.gamePhaseInfoLabel.htmlValue = `${infoIcon} You have been defeated.<br>
                No loot can be claimed. Press <span class="red-text">ABANDON</span> to return to the hub.`;
            return;
        }
        switch (this.state.gameState.nextPhase) {
            case GamePhase.PREPARE_UNIT:
                this.gamePhaseInfoLabel.htmlValue = `${infoIcon} Prepare for the battle.<br>
                Place your character in a vacant spot. Equip your gear. No item can be used right now.<br>Press <span class="blue-text">READY</span> to begin the battle.`;
                if (!this.gameLog.value) {
                    this.gameLog.value = `You enter level ${this.state.gameState.state.spotNumber} of ${this.state.gameState.spot.name}`;
                }
                break;
            case GamePhase.SPOT_COMPLETE:
                this.gamePhaseInfoLabel.htmlValue = `${infoIcon} Take a rest and prepare for the next battle.<br>
                Press <span class="green-text">I'M DONE</span> if you want to take your share and leave the dungeon.<br>
                Otherwise, consume the<span class="purple-text lighten-4">provision</span>to restore. Press <span class="orange-text">NEXT</span> to get ready for more.`;
                break;
            case GamePhase.SCENARIO_COMPLETE:
                if (this.state.userState.unit.achievements[ACHIEVEMENT_IDS.FIRST_BLOOD]) {
                    this.gamePhaseInfoLabel.htmlValue = `${infoIcon} The battle is over!<br>
                    Congratulations! You have reached the end of the dungeon!<br>
                    Press <span class="green-text">I'M DONE</span> to take your share and leave the dungeon.`;
                } else {
                    this.gamePhaseInfoLabel.htmlValue = `${infoIcon} The training is over!<br>
                    Congratulations! You have completed your training!<br>
                    Press <span class="green-text">I'M DONE</span> to take your reward and leave.`;
                }
                break;
            default:
                this.gamePhaseInfoLabel.htmlValue = `${infoIcon} The battle is taking turns.<br>
                Character movement costs<span class="orange-text">4</span>action points. Select a<span class="red-text">weapon</span>/<span class="purple-text">magic</span>/<span class="green-text">disposable</span>to attack the enemy.<br> 
                Select a<span class="green-text">disposable</span>/<span class="purple-text">magic</span>to recover / buff yourself or an ally. Changing gear costs<span class="orange-text">no</span>action points.`;
                break;
        }
    }

    private handleAchievements(): void {
        const unit = this.playersUnit();
        const achievements = this.state.gameState.unitActionResult?.result.achievements ??
            this.state.gameState.endRoundResult?.achievements ??
            this.state.gameState.spotCompleteResult?.achievements;
        if (!achievements || !unit) return;
        Object.keys(achievements)
            .filter(uid => this.isCurrentPlayerUnitId(Number(uid)))
            .forEach(uid => {
                Object.keys(achievements[Number(uid)]).forEach(code => this.achievementPopup.pop(code, unit));
            })
        this.questLog.updateWithGameUnit(unit);
    }

    private handleGameActionSound(): void {
        const actionResult = this.state.gameState.unitActionResult?.result.result;
        const actionType = this.state.gameState.unitActionResult?.action.action;
        if (this.state.gameState.unitActionResult?.result.drop ||
            this.state.gameState.endRoundResult?.drop
        ) {
            SoundService.play(SoundName.TREASURE, { delay: 0.2 });
        }
        if (actionResult === ActionResultType.CANT_USE ||
            actionResult === ActionResultType.IS_BROKEN ||
            actionResult === ActionResultType.NOT_ALLOWED ||
            actionResult === ActionResultType.NOT_EQUIPPED ||
            actionResult === ActionResultType.NOT_REACHABLE ||
            actionResult === ActionResultType.NO_AMMUNITION ||
            actionResult === ActionResultType.NOT_EMPTY ||
            actionResult === ActionResultType.NOT_ENOUGH_RESOURCES ||
            actionResult === ActionResultType.NOT_ENOUGH_SLOTS ||
            actionResult === ActionResultType.NOT_FOUND
        ) {
            SoundService.play(SoundName.DENIED);
            if ([ActionResultType.CANT_USE,
            ActionResultType.NOT_ALLOWED,
            ActionResultType.NOT_EQUIPPED,
            ActionResultType.NOT_REACHABLE,
            ActionResultType.NO_AMMUNITION].includes(actionResult)) {
                const item = this.unitItems.getChosenItem();
                if (!item) return;
                item.highlightError();
                if (actionResult !== ActionResultType.CANT_USE) return;
                const unit = this.playersUnit();
                unit.state.actionPoints < ((item.data as Weapon).useCost?.actionPoints ?? 0) &&
                    this.flowControls.highlightNoActionPoints();
                unit.state.stamina < ((item.data as Weapon).useCost?.stamina ?? 0) &&
                    this.flowControls.highlightNoStamina();
                unit.state.mana < ((item.data as Weapon).useCost?.mana ?? 0) &&
                    this.flowControls.highlightNoMana();
                unit.state.health < ((item.data as Weapon).useCost?.health ?? 0) &&
                    this.flowControls.highlightNoHealth();
            }
            return;
        }
        if ((this.state.gameState.nextPhase === GamePhase.ACTION_COMPLETE ||
            this.state.gameState.nextPhase === GamePhase.PREPARE_UNIT) &&
            (actionType === ActionType.PLACE || actionType === ActionType.MOVE)
        ) {
            SoundService.play(SoundName.MOVE);
        }
        if (this.state.gameState.nextPhase !== this.state.gameState.phase &&
            (this.state.gameState.nextPhase === GamePhase.SPOT_COMPLETE ||
                this.state.gameState.nextPhase === GamePhase.SCENARIO_COMPLETE)
        ) {
            SoundService.play(SoundName.COMPLETE);
        }
        if (actionType === ActionType.EQUIP || actionType === ActionType.UNEQUIP) {
            SoundService.play(SoundName.EQUIP);
        }
    }

    protected handlePlayerInfo(): void {
        this.unitItems.update(this.activeItemTypes(this.state.gameState.nextPhase));
        this.battlefield.updateBattleField();
        this.flowControls.update();
        this.flowControls.timeoutAutoNextPhase();
    }

    protected activeItemTypes(phase: GamePhase): ItemType[] {
        const unit = this.playersUnit();
        if (!unit || unit.isDead) return [];
        if (phase === GamePhase.PREPARE_UNIT) {
            return [ItemType.AMMUNITION, ItemType.ARMOR, ItemType.WEAPON];
        }
        if (phase === GamePhase.TAKE_ACTION && this.isCurrentUnitTurn()) {
            return [ItemType.AMMUNITION, ItemType.ARMOR, ItemType.WEAPON, ItemType.DISPOSABLE, ItemType.MAGIC];
        }
        if (phase === GamePhase.SPOT_COMPLETE) {
            return [ItemType.AMMUNITION, ItemType.ARMOR, ItemType.WEAPON, ItemType.PROVISION];
        }
        return [];
    }

    protected handleUserStatus(status: UserStatus): void {
        if (status !== UserStatus.IN_GAME && this.visible) {
            this.destroy();
            this.hide();
            this.configurator.show();
        }
    }

    protected logAction(): void {
        const head = (this.gameLog.value.length ? '<br>' : '');
        if (this.state.gameState.unitActionResult) {
            this.gameLog.value += head + this.gameLogRenderer.renderUnitActionResult(this.state.gameState.unitActionResult);
        }
        if (this.state.gameState.endRoundResult) {
            this.gameLog.value += head + this.gameLogRenderer.renderEndRoundResult(this.state.gameState.endRoundResult);
        }
        if (this.state.gameState.spotCompleteResult) {
            this.gameLog.value += head + this.gameLogRenderer.renderSpotCompleteResult(this.state.gameState.spotCompleteResult);
        }
    }

    protected updatePlayerInfoFromGameState(gameState: GameEvent): void {
        if (!this.state.playerInfo) { return; }
        this.state.playerInfo = gameState.players.filter(player => player.nickname === this.state.playerInfo.nickname)[0];
    }
}
