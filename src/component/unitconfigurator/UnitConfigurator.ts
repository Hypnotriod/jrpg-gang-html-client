import { delay, inject, injectable, singleton } from 'tsyringe';
import { BUTTON_AGILITY, BUTTON_ENDURANCE, BUTTON_HEALTH, BUTTON_INITIATIVE, BUTTON_INTELLIGENCE, BUTTON_JOBS, BUTTON_LEVEL_UP, BUTTON_LOBBY, BUTTON_LUCK, BUTTON_MANA, BUTTON_NEXT, BUTTON_PHYSIQUE, BUTTON_PREVIOUS, BUTTON_QUESTS, BUTTON_STAMINA, BUTTON_STRENGTH, BUTTON_TAB_SHOP_AMMUNITION, BUTTON_TAB_SHOP_ARMOR, BUTTON_TAB_SHOP_ITEMS, BUTTON_TAB_SHOP_MAGIC, BUTTON_TAB_SHOP_WEAPON, BUTTON_TRAINING, CHECKBOX_REPAIR, CHECKBOX_SELL, ITEM_DESCRIPTION_POPUP, LABEL_ACTION_POINTS, LABEL_AGILITY, LABEL_CLASS, LABEL_ENDURANCE, LABEL_HEALTH, LABEL_INITIATIVE, LABEL_INTELLIGENCE, LABEL_LUCK, LABEL_MANA, LABEL_PHYSIQUE, LABEL_STAMINA, LABEL_STRENGTH, SHOP_ITEMS_CONTAINER, UNIT_BOOTY, UNIT_ICON, UNIT_INFO, UNIT_ITEMS_CONTAINER, UNIT_PROGRESS, UNIT_RESISTANCE, CHECKBOX_UPGRADE, BUTTON_REPAIR_ALL, SHOP_ITEM_POPUP, UPGRADE_ITEM_POPUP, INSTRUCTIONS_POPUP, POPUP_SHADOW, NEW_QUESTS_ICON } from '../../constants/Components';
import { ActionType, Ammunition, InventoryItem, ItemType, UnitAttributes, UnitBaseAttributes, UnitInventory, ActionProperty, UnitProgress, UnitResistance, UnitBooty, GameShopStatus, Equipment, ActionResultType, EquipmentSlot, GameUnit, Weapon, UnitQuestStatus } from '../../domain/domain';
import { ActionRequestData, CreateRoomRequestData, RequestType, SwitchUnitRequestData } from '../../dto/requests';
import { ActionResultData, KEY_ARE_INSTRUCTIONS_SHOWN, QuestsStatusData, Response, ResponseStatus, ShopStatusData, UserStateData } from '../../dto/responses';
import GameStateService from '../../service/GameStateService';
import ServerCommunicatorService, { ServerCommunicatorHandler } from '../../service/ServerCommunicatorService';
import Component from '../Component';
import { component } from '../decorator/decorator';
import Jobs from '../jobs/Jobs';
import Lobby from '../lobby/Lobby';
import Button from '../ui/button/Button';
import Checkbox from '../ui/checkbox/Checkbox';
import Container from '../ui/container/Container';
import Icon from '../ui/icon/Icon';
import ItemIcon from '../ui/icon/ItemIcon';
import ShopItemIcon from '../ui/icon/ShopItemIcon';
import Label from '../ui/label/Label';
import ObjectDescription from '../ui/popup/ObjectDescription';
import { ACHIEVEMENT_IDS, BASE_UNIT_DESCRIPTIONS, QUEST_IDS, SCENARIO_IDS, USER_CLASSES, USER_CLASSES_SKINS } from '../../constants/Configuration';
import GameObjectRenderer from '../../service/GameObjectRenderer';
import { MusicName, SoundName, SoundService } from '../../service/SoundService';
import Quests from '../quests/Quests';
import { ShopItemPopup, ShopItemPopupMode } from '../ui/popup/ShopItemPopup';
import { InstructionsPopup } from '../ui/popup/InstructionsPopup';
import { compareItemsByName, startLoaderAnimation, stopLoaderAnimation, timeout } from '../../utils/utils';
import { TipsPopup } from '../ui/popup/TipsPopup';
import { GameTipKey } from '../../constants/Tips';
import { StorageService } from '../../service/StorageService';
import UpgradePopup from './UpgradePopup';
import { CustomizationPopup } from '../ui/popup/CustomizationPopup';

@singleton()
@injectable()
export default class UnitConfigurator extends Component implements ServerCommunicatorHandler {
    @component(BUTTON_LOBBY)
    private readonly lobbyButton: Button;
    @component(BUTTON_TRAINING)
    private readonly trainingButton: Button;
    @component(BUTTON_JOBS)
    private readonly jobsButton: Button;
    @component(BUTTON_QUESTS)
    private readonly questsButton: Button;
    @component(UNIT_ICON)
    private readonly unitIcon: Icon;
    @component(UNIT_INFO)
    private readonly unitInfo: Container;
    @component(UNIT_BOOTY)
    private readonly unitBooty: Label;
    @component(UNIT_PROGRESS)
    private readonly unitProgress: Label;
    @component(BUTTON_HEALTH)
    private readonly btnHealth: Button;
    @component(BUTTON_STAMINA)
    private readonly btnStamina: Button;
    @component(BUTTON_MANA)
    private readonly btnMana: Button;
    @component(BUTTON_STRENGTH)
    private readonly btnStrength: Button;
    @component(BUTTON_PHYSIQUE)
    private readonly btnPhysique: Button;
    @component(BUTTON_AGILITY)
    private readonly btnAgility: Button;
    @component(BUTTON_ENDURANCE)
    private readonly btnEndurance: Button;
    @component(BUTTON_INTELLIGENCE)
    private readonly btnIntelligence: Button;
    @component(BUTTON_INITIATIVE)
    private readonly btnInitiative: Button;
    @component(BUTTON_LUCK)
    private readonly btnLuck: Button;
    @component(BUTTON_PREVIOUS)
    private readonly btnUnitPrevious: Button;
    @component(BUTTON_NEXT)
    private readonly btnUnitNext: Button;
    @component(LABEL_CLASS)
    private readonly labelClass: Label;
    @component(LABEL_HEALTH)
    private readonly labelHealth: Label;
    @component(LABEL_STAMINA)
    private readonly labelStamina: Label;
    @component(LABEL_MANA)
    private readonly labelMana: Label;
    @component(LABEL_ACTION_POINTS)
    private readonly labelActionPoints: Label;
    @component(LABEL_STRENGTH)
    private readonly labelStrength: Label;
    @component(LABEL_PHYSIQUE)
    private readonly labelPhysique: Label;
    @component(LABEL_AGILITY)
    private readonly labelAgility: Label;
    @component(LABEL_ENDURANCE)
    private readonly labelEndurance: Label;
    @component(LABEL_INTELLIGENCE)
    private readonly labelIntelligence: Label;
    @component(LABEL_INITIATIVE)
    private readonly labelInitiative: Label;
    @component(LABEL_LUCK)
    private readonly labelLuck: Label;
    @component(UNIT_RESISTANCE)
    private readonly unitResistance: Label;
    @component(ITEM_DESCRIPTION_POPUP)
    private readonly itemDescription: ObjectDescription;
    @component(CHECKBOX_SELL)
    private readonly checkboxSell: Checkbox;
    @component(CHECKBOX_UPGRADE)
    private readonly checkboxUpgrade: Checkbox;
    @component(CHECKBOX_REPAIR)
    private readonly checkboxRepair: Checkbox;
    @component(BUTTON_REPAIR_ALL)
    private readonly btnRepairAll: Button;
    @component(BUTTON_LEVEL_UP)
    private readonly btnLevelUp: Button;
    @component(BUTTON_TAB_SHOP_WEAPON)
    private readonly btnTabShopWeapon: Button;
    @component(BUTTON_TAB_SHOP_AMMUNITION)
    private readonly btnTabShopAmmunition: Button;
    @component(BUTTON_TAB_SHOP_ARMOR)
    private readonly btnTabShopArmor: Button;
    @component(BUTTON_TAB_SHOP_MAGIC)
    private readonly btnTabShopMagic: Button;
    @component(BUTTON_TAB_SHOP_ITEMS)
    private readonly btnTabShopItems: Button;
    @component(SHOP_ITEM_POPUP)
    private readonly shopItemPopup: ShopItemPopup;
    @component(UPGRADE_ITEM_POPUP)
    private readonly upgradeItemPopup: UpgradePopup;
    @component(INSTRUCTIONS_POPUP)
    private readonly instructionsPopup: InstructionsPopup;
    @component(POPUP_SHADOW)
    private readonly popupShadow: Container;
    @component(NEW_QUESTS_ICON)
    private readonly newQuestsIcon: Container;

    private readonly unitItems: Map<number, ItemIcon> = new Map();
    private readonly shopItems: Map<number, ItemIcon> = new Map();
    private shopFilter: string[] = [];

    constructor(
        private readonly communicator: ServerCommunicatorService,
        private readonly state: GameStateService,
        private readonly renderer: GameObjectRenderer,
        private readonly tips: TipsPopup,
        private readonly storage: StorageService,
        private readonly customization: CustomizationPopup,
        @inject(delay(() => Lobby)) private readonly lobby: Lobby,
        @inject(delay(() => Jobs)) private readonly jobs: Jobs,
        @inject(delay(() => Quests)) private readonly quests: Quests,
    ) {
        super();
    }

    public async show(): Promise<void> {
        startLoaderAnimation();
        this.unitItems.forEach(item => item.destroy());
        this.unitItems.clear();
        this.communicator.sendMessage(RequestType.USER_STATUS);
        this.communicator.sendMessage(RequestType.QUESTS_STATUS);
        this.communicator.sendMessage(RequestType.SHOP_STATUS);
        await Promise.all([this.communicator.until(RequestType.SHOP_STATUS), timeout(350)]);
        SoundService.play(MusicName.DRONE_MAIN, { skipIfPlaying: true, loop: true });
        SoundService.stop(MusicName.DRONE_CAVE, { fade: 0.2 });
        super.show();
        this.manageTips();
        stopLoaderAnimation();
    }

    protected manageTips(): void {
        if (!this.storage.getItem(KEY_ARE_INSTRUCTIONS_SHOWN) &&
            !this.state.userState.unit.achievements[ACHIEVEMENT_IDS.TRAINING_COMPLETED]) {
            this.instructionsPopup.show();
        } else {
            this.tips.showTip(GameTipKey.MAIN_HUB);
        }
        const progress: UnitProgress = this.state.userState.unit.stats.progress;
        if (progress.experience >= progress.experienceNext!) {
            this.tips.showTip(GameTipKey.LEVEL_UP);
        }
        if (this.state.userState.unit.quests[QUEST_IDS.QUEST_TRAINING] === UnitQuestStatus.COMPLETED) {
            this.tips.showTip(GameTipKey.REPLENISH_SUPPLIES);
            this.tips.showTip(GameTipKey.MANAGE_INVENTORY);
        }
        if (this.state.userState.unit.quests[QUEST_IDS.QUEST_TRAINING] === UnitQuestStatus.ACTIVE) {
            this.tips.showTip(GameTipKey.START_TRAINING_QUEST);
        }
        if (this.state.userState.unit.achievements[ACHIEVEMENT_IDS.TRAINING_COMPLETED] &&
            this.state.userState.unit.quests[QUEST_IDS.QUEST_TRAINING] !== UnitQuestStatus.COMPLETED
        ) {
            this.tips.showTip(GameTipKey.RESOLVE_TRAINING_QUEST);
        }
        if (this.state.userState.unit.inventory.armor?.some(a => (a.wearout ?? 0) > 0) ||
            this.state.userState.unit.inventory.weapon?.some(w => (w.wearout ?? 0) > 0)) {
            this.tips.showTip(GameTipKey.REPAIR_GEAR);
        }
    }

    protected initialize(): void {
        this.hide();
        this.addHorizontalScroll(this.findChild(UNIT_ITEMS_CONTAINER)!, 78);
        this.itemDescription.hide();
        this.communicator.subscribe([
            RequestType.USER_STATUS,
            RequestType.JOIN,
            RequestType.SHOP_STATUS,
            RequestType.CONFIGURATION_ACTION,
            RequestType.SHOP_ACTION,
            RequestType.QUESTS_STATUS
        ], this);
        this.lobbyButton.onClick = target => this.goToLobby();
        this.trainingButton.onClick = target => this.goToTraining();
        this.jobsButton.onClick = target => this.goToJobs();
        this.questsButton.onClick = target => this.goToQuests();
        this.btnHealth.onClick = target => this.skillUp(ActionProperty.HEALTH);
        this.btnStamina.onClick = target => this.skillUp(ActionProperty.STAMINA);
        this.btnMana.onClick = target => this.skillUp(ActionProperty.MANA);
        this.btnStrength.onClick = target => this.skillUp(ActionProperty.STRENGTH);
        this.btnPhysique.onClick = target => this.skillUp(ActionProperty.PHYSIQUE);
        this.btnAgility.onClick = target => this.skillUp(ActionProperty.AGILITY);
        this.btnEndurance.onClick = target => this.skillUp(ActionProperty.ENDURANCE);
        this.btnIntelligence.onClick = target => this.skillUp(ActionProperty.INTELLIGENCE);
        this.btnInitiative.onClick = target => this.skillUp(ActionProperty.INITIATIVE);
        this.btnLuck.onClick = target => this.skillUp(ActionProperty.LUCK);
        this.btnLevelUp.onClick = target => this.levelUp();
        this.btnUnitPrevious.onClick = target => this.previousUnit();
        this.btnUnitNext.onClick = target => this.nextUnit();
        this.checkboxSell.onChange = target => this.onCheckboxChange(target);
        this.checkboxUpgrade.onChange = target => this.onCheckboxChange(target);
        this.checkboxRepair.onChange = target => this.onCheckboxChange(target);

        this.btnRepairAll.onClick = target => this.onRepairAll();
        this.btnTabShopWeapon.onClick = target => this.onShopFilterClick(target, ['weapon']);
        this.btnTabShopAmmunition.onClick = target => this.onShopFilterClick(target, ['ammunition']);
        this.btnTabShopArmor.onClick = target => this.onShopFilterClick(target, ['armor']);
        this.btnTabShopMagic.onClick = target => this.onShopFilterClick(target, ['magic']);
        this.btnTabShopItems.onClick = target => this.onShopFilterClick(target, ['disposable', 'provision']);
        this.shopFilter = ['disposable', 'provision'];
        this.btnTabShopItems.disable();

        this.labelHealth.descriptionPopup = this.itemDescription;
        this.labelStamina.descriptionPopup = this.itemDescription;
        this.labelMana.descriptionPopup = this.itemDescription;
        this.labelActionPoints.descriptionPopup = this.itemDescription;
        this.labelStrength.descriptionPopup = this.itemDescription;
        this.labelPhysique.descriptionPopup = this.itemDescription;
        this.labelAgility.descriptionPopup = this.itemDescription;
        this.labelEndurance.descriptionPopup = this.itemDescription;
        this.labelIntelligence.descriptionPopup = this.itemDescription;
        this.labelInitiative.descriptionPopup = this.itemDescription;
        this.labelLuck.descriptionPopup = this.itemDescription;
        this.unitIcon.descriptionPopup = this.itemDescription;
        this.unitBooty.descriptionPopup = this.itemDescription;
        this.unitProgress.descriptionPopup = this.itemDescription;
        this.unitResistance.descriptionPopup = this.itemDescription;

        this.labelHealth.description = { Health: 'The hit points the character can take before dying' };
        this.labelStamina.description = { Stamina: 'A weapon may require stamina points to perform an action' };
        this.labelMana.description = { Mana: 'A weapon or spell may require mana points to perform an action' };
        this.labelActionPoints.description = { ActionPoints: 'A weapon, spell, or disposable item may require action points to perform an action' };
        this.labelStrength.description = { Strength: 'Enhances stabbing, cutting, crushing, and bleeding damage' };
        this.labelPhysique.description = { Physique: 'Affects stun chance. For every 10 points, adds 1 point to all physical resistances' };
        this.labelAgility.description = { Agility: 'Affects attack/dodge chance' };
        this.labelEndurance.description = { Endurance: 'Affects stamina recovery' };
        this.labelIntelligence.description = { Intelligence: 'Enhances fire, cold, lightning, acid, exhaustion, manaDrain, fear, curse, and madness damage.' };
        this.labelInitiative.description = { Initiative: 'Affects turn order. For every 10 points, adds 1 action point' };
        this.labelLuck.description = { Luck: 'Affects critical chance' };
        this.unitBooty.description = { Booty: 'Character coins and rubies' };
        this.unitProgress.description = { Progress: 'Character level, experience and attribute points' };
        this.unitResistance.description = { Resistance: 'Character resistance' };

        this.instructionsPopup.shadow = this.popupShadow;
        this.shopItemPopup.shadow = this.popupShadow;
        this.shopItemPopup.descriptionPopup = this.itemDescription;
        this.upgradeItemPopup.shadow = this.popupShadow;
        this.upgradeItemPopup.descriptionPopup = this.itemDescription;

        this.instructionsPopup.onHide = () => {
            this.storage.setItem(KEY_ARE_INSTRUCTIONS_SHOWN, 'true');
            this.tips.showTip(GameTipKey.MAIN_HUB);
        };

        this.unitIcon.onClick = () => this.onUnitIconClick();

        this.newQuestsIcon.hide();
    }

    protected onShopFilterClick(target: Button, filter: string[]): void {
        this.btnTabShopWeapon === target ? this.btnTabShopWeapon.disable() : this.btnTabShopWeapon.enable();
        this.btnTabShopAmmunition === target ? this.btnTabShopAmmunition.disable() : this.btnTabShopAmmunition.enable();
        this.btnTabShopArmor === target ? this.btnTabShopArmor.disable() : this.btnTabShopArmor.enable();
        this.btnTabShopMagic === target ? this.btnTabShopMagic.disable() : this.btnTabShopMagic.enable();
        this.btnTabShopItems === target ? this.btnTabShopItems.disable() : this.btnTabShopItems.enable();
        this.shopFilter = filter;
        this.updateShopStatus(this.state.shopStatus);
    }

    protected goToLobby(): void {
        this.hide();
        this.communicator.sendMessage(RequestType.ENTER_LOBBY);
        this.lobby.show();
    }

    protected goToTraining(): void {
        this.hide();
        this.communicator.sendMessage(RequestType.ENTER_LOBBY);
        this.communicator.sendMessage(RequestType.CREATE_ROOM, {
            scenarioId: SCENARIO_IDS.TRAINING,
        } as CreateRoomRequestData);
        this.communicator.sendMessage(RequestType.START_GAME);
    }

    protected goToJobs(): void {
        this.hide();
        this.jobs.show();
    }

    protected goToQuests(): void {
        this.hide();
        this.quests.show();
    }

    public handleServerResponse(response: Response): void {
        if (response.status !== ResponseStatus.OK) {
            SoundService.play(SoundName.DENIED);
            return;
        }
        switch (response.type) {
            case RequestType.SHOP_ACTION:
            case RequestType.CONFIGURATION_ACTION:
                this.manageRequestedActionSound(response);
                this.manageRequestedActionTips(response);
                break;
            case RequestType.JOIN:
            case RequestType.USER_STATUS:
                this.updateUserStatus(response.data as UserStateData);
                this.state.shopStatus && this.updateShopStatus(this.state.shopStatus);
                break;
            case RequestType.SHOP_STATUS:
                this.state.shopStatus = (response.data as ShopStatusData).shop;
                this.updateShopStatus(this.state.shopStatus);
                break;
            case RequestType.QUESTS_STATUS:
                this.updateNewQuestsIcon(response.data as QuestsStatusData);
                break;
        }
    }

    protected updateNewQuestsIcon(questsStatus: QuestsStatusData): void {
        const unit = this.state.userState.unit;
        questsStatus.quests.quests.some(quest => {
            if (quest.status === UnitQuestStatus.COMPLETED || quest.status === UnitQuestStatus.FAILED) return false;
            return (quest.status === UnitQuestStatus.ACTIVE) ?
                this.state.checkRequirements(unit, quest.completion.requirements) :
                this.state.checkRequirements(unit, quest.activation.requirements);
        }) ? this.newQuestsIcon.show() : this.newQuestsIcon.hide();
    }

    public handleConnectionLost(): void {
        this.unitItems.forEach(item => item.destroy());
        this.shopItems.forEach(item => item.destroy());
        this.unitItems.clear();
        this.shopItems.clear();
        this.hide();
    }

    protected manageRequestedActionTips(response: Response) {
        const action = (response.data as ActionResultData).action;
        if ((response.data as ActionResultData).actionResult.result !== ActionResultType.ACCOMPLISHED) {
            return;
        }
        if (action.action === ActionType.EQUIP &&
            this.state.userState.unit.quests[QUEST_IDS.QUEST_TRAINING] === UnitQuestStatus.COMPLETED &&
            this.unitItems.get(action.itemUid!)?.data.type === ItemType.ARMOR) {
            this.tips.showTip(GameTipKey.ARMOR_PROTECTION);
        }
    }

    protected manageRequestedActionSound(response: Response) {
        const action = (response.data as ActionResultData).action;
        if ((response.data as ActionResultData).actionResult.result !== ActionResultType.ACCOMPLISHED) {
            SoundService.play(SoundName.DENIED);
            return;
        }
        if (action.action === ActionType.BUY) {
            SoundService.play(SoundName.TREASURE);
        } else if (action.action === ActionType.EQUIP || action.action === ActionType.UNEQUIP) {
            SoundService.play(SoundName.EQUIP);
        } else if (action.action === ActionType.REPAIR || action.action === ActionType.REPAIR_ALL) {
            SoundService.play(SoundName.TREASURE);
            SoundService.play(SoundName.REPAIR);
        } else if (action.action === ActionType.SELL) {
            SoundService.play(SoundName.TREASURE);
        } else if (action.action === ActionType.BUY_AND_UPGRADE) {
            SoundService.play(SoundName.TREASURE);
            SoundService.play(SoundName.BUFF);
        }
    }

    protected updateShopStatus(data: GameShopStatus): void {
        this.updateShopInventoryIcons(data.items);
        this.updateUnitInventoryIcons(this.state.userState.unit.inventory);
        this.updateRepairAllButton();
    }

    protected updateShopInventoryIcons(inventory: UnitInventory): void {
        const filter = (type: string, arr?: any[]) => !this.shopFilter.length || this.shopFilter.includes(type) ? (arr ?? []) : [];
        let inventoryItems: InventoryItem[] = [
            ...filter('weapon', inventory.weapon),
            ...filter('ammunition', inventory.ammunition),
            ...filter('magic', inventory.magic?.filter(magic =>
                !this.state.userState.unit.inventory.magic?.some(m => m.code === magic.code))),
            ...filter('armor', inventory.armor),
            ...filter('disposable', inventory.disposable),
            ...filter('provision', inventory.provision),
        ];
        if (this.shopFilter.includes('disposable')) {
            inventoryItems = inventoryItems.filter(i => i.code.split('-')[0] !== 'scroll');
        }
        if (this.shopFilter.includes('magic')) {
            inventoryItems.push(...(inventory.disposable?.filter(i => i.code.split('-')[0] === 'scroll') ?? []));
        }
        inventoryItems.forEach(v => this.updateShopItem(v));
        this.shopItems.forEach((icon, uid) => {
            if (!inventoryItems.find(i => i.uid === uid)) {
                icon.destroy();
                this.shopItems.delete(uid);
            }
        });
    }

    protected updateShopItem(data: InventoryItem): void {
        const unit = this.state.userState.unit;
        let iconItem = this.shopItems.get(data.uid!);
        if (!iconItem) {
            iconItem = ShopItemIcon.createShopItemIcon(data.code, this, SHOP_ITEMS_CONTAINER)!;
            iconItem.onClick = target => this.onShopItemClick(target);
            iconItem.descriptionPopup = this.itemDescription;
            iconItem.isShopItem = true;
        }
        this.shopItems.set(data.uid!, iconItem);
        this.state.checkPrice(unit, data.price) ? iconItem.enable() : iconItem.disable();
        iconItem.unit = this.unitWithMaxedState();
        iconItem.hint = iconItem.enabled ? 'Click to Buy' : '!Can\'t Buy';
        iconItem.update(data, this.state);
    }

    protected unitWithMaxedState(): GameUnit {
        const unit = this.state.userState.unit
        return {
            ...unit, state: {
                ...unit.stats.baseAttributes,
                actionPoints: unit.stats.baseAttributes.actionPoints +
                    Math.floor((unit.stats.attributes.initiative + this.extraAttributeValue('initiative')) / 10),
                stress: 0,
            }
        };
    }

    protected updateUserStatus(data: UserStateData): void {
        this.state.userState = data;
        const clazz = this.state.userState.playerInfo.class;
        this.unitIcon.icon = this.state.userState.playerInfo.customization?.skin ?? this.state.userState.playerInfo.class;
        this.unitIcon.description = { [clazz]: BASE_UNIT_DESCRIPTIONS[clazz].description };
        this.unitInfo.value = this.state.userState.playerInfo.nickname;
        this.labelClass.value = clazz;
        this.updateUnitInventoryIcons(this.state.userState.unit.inventory);
        this.updateBooty();
        this.updateResistance();
        this.updateProgress();
        this.updateUnitAttributes();
        this.updateActiveItems();
        this.updateRepairAllButton();
        if (!this.state.userState.unit.achievements[ACHIEVEMENT_IDS.TRAINING_COMPLETED]) {
            this.lobbyButton.hide();
            this.trainingButton.show();
            !this.state.userState.unit.quests[QUEST_IDS.QUEST_TRAINING] ?
                this.trainingButton.disable() : this.trainingButton.enable();
        } else {
            this.trainingButton.hide();
            this.lobbyButton.show();
            this.state.userState.unit.quests[QUEST_IDS.QUEST_TRAINING] !== UnitQuestStatus.COMPLETED ?
                this.lobbyButton.disable() : this.lobbyButton.enable();
        }
    }

    protected updateBooty(): void {
        const bt: UnitBooty = this.state.userState.unit.booty;
        this.unitBooty.htmlValue = `${this.keyValueIcon('Coins', 'coin', bt.coins)}<br>
                                ${this.keyValueIcon('Ruby', 'ruby', bt.ruby)}<br>`;
    }

    protected updateResistance(): void {
        const res: UnitResistance = this.state.userState.unit.stats.resistance;
        this.unitResistance.htmlValue = `${this.keyValue('Stabbing', res.stabbing || 0)}${this.extraResist('stabbing')}<br>
                                     ${this.keyValue('Cutting', res.cutting || 0)}${this.extraResist('cutting')}<br>
                                     ${this.keyValue('Crushing', res.crushing || 0)}${this.extraResist('crushing')}<br>
                                     ${this.keyValue('Fire', res.fire || 0)}${this.extraResist('fire')}<br>
                                     ${this.keyValue('Cold', res.cold || 0)}${this.extraResist('cold')}<br>
                                     ${this.keyValue('Lightning', res.lightning || 0)}${this.extraResist('lightning')}<br>
                                     ${this.keyValue('Acid', res.acid || 0)}${this.extraResist('acid')}<br>
                                     ${this.keyValue('Poison', res.poison || 0)}${this.extraResist('poison')}<br>
                                     ${this.keyValue('Exhaustion', res.exhaustion || 0)}${this.extraResist('exhaustion')}<br>
                                     ${this.keyValue('ManaDrain', res.manaDrain || 0)}${this.extraResist('manaDrain')}<br>
                                     ${this.keyValue('Bleeding', res.bleeding || 0)}${this.extraResist('bleeding')}<br>
                                     ${this.keyValue('Fear', res.fear || 0)}${this.extraResist('fear')}<br>
                                     ${this.keyValue('Curse', res.curse || 0)}${this.extraResist('curse')}<br>
                                     ${this.keyValue('Madness', res.madness || 0)}${this.extraResist('madness')}<br>
                                     `;
    }

    protected updateProgress(): void {
        const pr: UnitProgress = this.state.userState.unit.stats.progress;
        this.unitProgress.htmlValue = `${this.keyValue('Level', pr.level)}<br>
                                   ${this.keyValue('Exp', pr.experience, pr.experienceNext)}<br>
                                   ${this.keyValue('Base Attr Points', pr.baseAttributesPoints || 0)}<br>
                                   ${this.keyValue('Attr Points', pr.attributesPoints || 0)}`;
        pr.experience >= pr.experienceNext! ? this.btnLevelUp.show() : this.btnLevelUp.hide();
    }

    protected updateUnitAttributes(): void {
        const hasBaseAttributes: boolean = Boolean(this.state.userState.unit.stats.progress.baseAttributesPoints);
        const hasAttributes: boolean = Boolean(this.state.userState.unit.stats.progress.attributesPoints);
        const baseAttr: UnitBaseAttributes = this.state.userState.unit.stats.baseAttributes;
        const attr: UnitAttributes = this.state.userState.unit.stats.attributes;

        hasBaseAttributes ? this.btnHealth.show() : this.btnHealth.hide();
        hasBaseAttributes ? this.btnStamina.show() : this.btnStamina.hide();
        hasBaseAttributes ? this.btnMana.show() : this.btnMana.hide();
        hasAttributes ? this.btnStrength.show() : this.btnStrength.hide();
        hasAttributes ? this.btnPhysique.show() : this.btnPhysique.hide();
        hasAttributes ? this.btnAgility.show() : this.btnAgility.hide();
        hasAttributes ? this.btnEndurance.show() : this.btnEndurance.hide();
        hasAttributes ? this.btnIntelligence.show() : this.btnIntelligence.hide();
        hasAttributes ? this.btnInitiative.show() : this.btnInitiative.hide();
        hasAttributes ? this.btnLuck.show() : this.btnLuck.hide();

        this.labelHealth.htmlValue = this.keyValue('Health', baseAttr.health ?? 0) + this.extraBaseAttribute('health');
        this.labelStamina.htmlValue = this.keyValue('Stamina', baseAttr.stamina ?? 0) + this.extraBaseAttribute('stamina');
        this.labelMana.htmlValue = this.keyValue('Mana', baseAttr.mana ?? 0) + this.extraBaseAttribute('mana');
        this.labelActionPoints.htmlValue =
            this.keyValue('Action Points', baseAttr.actionPoints) +
            this.extraValue(
                this.extraAttributeValue('actionPoints') +
                Math.max(0, Math.floor((attr.initiative + this.extraAttributeValue('initiative')) / 10))
            );

        this.labelStrength.htmlValue = this.keyValue('Strength', attr.strength ?? 0) + this.extraAttribute('strength');
        this.labelPhysique.htmlValue = this.keyValue('Physique', attr.physique ?? 0) + this.extraAttribute('physique');
        this.labelAgility.htmlValue = this.keyValue('Agility', attr.agility ?? 0) + this.extraAttribute('agility');
        this.labelEndurance.htmlValue = this.keyValue('Endurance', attr.endurance ?? 0) + this.extraAttribute('endurance');
        this.labelIntelligence.htmlValue = this.keyValue('Intelligence', attr.intelligence ?? 0) + this.extraAttribute('intelligence');
        this.labelInitiative.htmlValue = this.keyValue('Initiative', attr.initiative ?? 0) + this.extraAttribute('initiative');
        this.labelLuck.htmlValue = this.keyValue('Luck', attr.luck ?? 0) + this.extraAttribute('luck');
    }

    protected extraResist(key: string): string {
        const extra = ['stabbing', 'cutting', 'crushing', 'fire', 'cold', 'lightning', 'acid'].includes(key) ?
            Math.floor(this.state.userState.unit.stats.attributes.physique / 10) : 0;
        const value = (this.state.userState.unit.inventory
            .armor?.reduce((acc, a) => acc + this.totalResistanceModification(a, key), 0) || 0) + extra;
        return this.extraValue(value);
    }

    protected extraBaseAttributeValue(key: string): number {
        return (this.state.userState.unit.inventory
            .armor?.reduce((acc, a) => acc + this.state.totalBaseAttributeModification(a, key), 0) || 0);
    }

    protected extraBaseAttribute(key: string): string {
        const value = this.extraBaseAttributeValue(key);
        return this.extraValue(value);
    }

    protected extraAttributeValue(key: string): number {
        return (this.state.userState.unit.inventory
            .armor?.reduce((acc, a) => acc + this.state.totalAttributeModification(a, key), 0) || 0);
    }

    protected extraAttribute(key: string): string {
        const value = this.extraAttributeValue(key);
        return this.extraValue(value);
    }

    protected extraValue(value: number): string {
        if (!value) return '';
        return value > 0 ?
            ` <span class="light-green darken-2">+${value}</span>` :
            ` <span class="red darken-2">${value}</span>`;
    }

    protected totalResistanceModification(equipment: Equipment, key: string): number {
        if (!equipment.equipped) return 0;
        let result = equipment.modification?.reduce((acc, m) => acc + (m.resistance as any)?.[key] || 0, 0) ?? 0;
        result += equipment.upgrades?.reduce((acc, m) => acc + (m.modification?.resistance as any)?.[key] || 0, 0) ?? 0;
        return result;
    }

    protected keyValue(key: string, value?: number, valueOf?: number): string {
        return valueOf === undefined ?
            `<span class="orange-text" style="padding: 0;">${key}</span> ${value || 0}` :
            `<span class="orange-text" style="padding: 0;">${key}</span> ${value || 0} / ${valueOf}`;
    }

    protected keyValueIcon(key: string, icon: string, value?: number): string {
        return `<span class="orange-text" style="padding: 0;">
            <img src="./assets/icons/${icon}.png" style="vertical-align: middle; padding-bottom: 4px; width: 12px;" />
            ${key}</span> ${value || 0}`;
    }

    protected objValues(obj: any): string {
        let result = '';
        Object.keys(obj).forEach(key => result +=
            (obj[key] instanceof Object ?
                `${key}:<br> ${this.objValues(obj[key])}` :
                `${key}: ${obj[key]}<br>`));
        return result;
    }

    protected updateUnitInventoryIcons(inventory: UnitInventory): void {
        const inventoryItems: InventoryItem[] = [
            ...(inventory.weapon || []),
            ...(inventory.ammunition || []),
            ...(inventory.magic || []),
            ...(inventory.armor?.filter(a => a.slot === EquipmentSlot.WEAPON) || []),
            ...(inventory.armor?.filter(a => a.slot === EquipmentSlot.HAND) || []),
            ...(inventory.armor?.filter(a => a.slot === EquipmentSlot.BODY) || []),
            ...(inventory.armor?.filter(a => a.slot === EquipmentSlot.HEAD) || []),
            ...(inventory.armor?.filter(a => a.slot === EquipmentSlot.LEG) || []),
            ...(inventory.armor?.filter(a => a.slot === EquipmentSlot.NECK) || []),
            ...(inventory.disposable || []).sort(compareItemsByName),
            ...(inventory.provision || []).sort(compareItemsByName),
        ];
        if (inventoryItems.length !== this.unitItems.size) {
            this.unitItems.forEach(item => item.destroy());
            this.unitItems.clear();
        }
        inventoryItems.forEach(v => this.updateUnitItem(v));
        this.unitItems.forEach((icon, uid) => {
            if (!inventoryItems.find(i => i.uid === uid)) {
                icon.destroy();
                this.unitItems.delete(uid);
            }
        });
    }

    protected updateUnitItem(data: InventoryItem): void {
        let iconItem = this.unitItems.get(data.uid!);
        if (this.state.shopStatus && this.state.shopStatus.purchase[data.uid!]) {
            (data as any).purchasePrice = this.state.shopStatus.purchase[data.uid!];
        }
        if (this.state.shopStatus && this.state.shopStatus.repair[data.uid!]) {
            (data as any).repairPrice = this.state.shopStatus.repair[data.uid!];
        }
        if (!iconItem) {
            iconItem = ItemIcon.createItemIcon(data.code, this, UNIT_ITEMS_CONTAINER)!;
            iconItem.onClick = target => this.onUnitItemClick(target);
            iconItem.descriptionPopup = this.itemDescription;
        }
        this.unitItems.set(data.uid!, iconItem);
        iconItem.unit = this.unitWithMaxedState();
        this.updateUnitItemHint(iconItem, data);
        iconItem.update(data, this.state);
    }

    protected updateUnitItemHint(iconItem: ItemIcon, data: InventoryItem): void {
        if (this.checkboxSell.checked) {
            iconItem.hint = data.canBeSold ? 'Click to Sell' : '!Can\'t Sell';
            return;
        }
        if (this.checkboxRepair.checked) {
            if (data.type === ItemType.WEAPON || data.type === ItemType.ARMOR) {
                iconItem.hint = (data as Weapon).wearout ? 'Click to Repair' : '';
            } else {
                iconItem.hint = '';
            }
            return;
        }
        if (data.type === ItemType.WEAPON ||
            data.type === ItemType.ARMOR ||
            data.type === ItemType.AMMUNITION) {
            if (!iconItem.usable) {
                iconItem.hint = '!Can\'t Use';
            } else {
                iconItem.hint = (data as Weapon).equipped ? 'Click to Unequip' : 'Click to Equip';
            }
            return;
        }
        iconItem.hint = '';
    }

    protected onCheckboxChange(target: Checkbox): void {
        if (target.checked && target === this.checkboxSell) {
            this.checkboxRepair.checked = false;
            this.checkboxUpgrade.checked = false;
        } else if (target.checked && target === this.checkboxRepair) {
            this.checkboxSell.checked = false;
            this.checkboxUpgrade.checked = false;
        } else if (target.checked && target === this.checkboxUpgrade) {
            this.checkboxRepair.checked = false;
            this.checkboxSell.checked = false;
        }
        this.updateActiveItems();
    }

    protected onUnitItemClick(target: ItemIcon): void {
        SoundService.play(SoundName.CLICK);
        if (this.checkboxSell.checked) {
            this.sellItem(target);
        } else if (this.checkboxUpgrade.checked) {
            this.upgradeItem(target);
        } else if (this.checkboxRepair.checked) {
            this.repairItem(target);
        } else {
            this.equipUnequipItem(target);
        }
    }

    protected updateActiveItems(): void {
        this.unitItems.forEach(item => {
            if (this.checkboxSell.checked) {
                item.data.canBeSold ? item.enable() : item.disable();
            } else if (this.checkboxRepair.checked) {
                (item.data as Equipment).wearout ? item.enable() : item.disable();
            } else if (this.checkboxUpgrade.checked) {
                !(item.data as Equipment).upgrades?.length && (item.data as Equipment).upgradesNumber ? item.enable() : item.disable();
            } else {
                item.enable();
            }
            this.updateUnitItemHint(item, item.data);
        })
    }

    protected equipUnequipItem(target: ItemIcon): void {
        if (target.data.type === ItemType.NONE ||
            target.data.type === ItemType.DISPOSABLE ||
            target.data.type === ItemType.PROVISION ||
            target.data.type === ItemType.MAGIC
        ) { return; }
        this.communicator.sendMessage(RequestType.CONFIGURATION_ACTION, {
            action: !(target.data as Ammunition).equipped ? ActionType.EQUIP : ActionType.UNEQUIP,
            itemUid: target.data.uid!,
        } as ActionRequestData);
        this.communicator.sendMessage(RequestType.USER_STATUS);
    }

    protected async skillUp(skill: ActionProperty): Promise<void> {
        this.communicator.sendMessage(RequestType.CONFIGURATION_ACTION, {
            action: ActionType.SKILL_UP,
            property: skill,
        } as ActionRequestData);
        this.communicator.sendMessage(RequestType.USER_STATUS);
        await this.communicator.until(RequestType.CONFIGURATION_ACTION);
        SoundService.play(SoundName.SKILL_UP);
    }

    protected levelUp(): void {
        SoundService.play(SoundName.LEVEL_UP);
        this.communicator.sendMessage(RequestType.CONFIGURATION_ACTION, {
            action: ActionType.LEVEL_UP,
        } as ActionRequestData);
        this.communicator.sendMessage(RequestType.SHOP_STATUS);
        this.communicator.sendMessage(RequestType.USER_STATUS);
        this.communicator.sendMessage(RequestType.QUESTS_STATUS);
    }

    protected upgradeItem(target: ItemIcon): void {
        const upgrades = (this.state.shopStatus.items.upgrade ?? []).filter(u => target.data.type === u.kind as unknown as ItemType);
        this.upgradeItemPopup.item = target.data;
        this.upgradeItemPopup.update(upgrades);
        this.upgradeItemPopup.show();
    }

    protected sellItem(target: ItemIcon): void {
        this.shopItemPopup.mode = ShopItemPopupMode.SELL;
        this.shopItemPopup.item = target.data;
        this.shopItemPopup.show();
        this.shopItemPopup.onYes = (quantity) => {
            this.communicator.sendMessage(RequestType.SHOP_ACTION, {
                action: ActionType.SELL,
                itemUid: target.data.uid!,
                quantity,
            } as ActionRequestData);
            this.communicator.sendMessage(RequestType.USER_STATUS);
        };
    }

    protected repairItem(target: ItemIcon): void {
        this.shopItemPopup.mode = ShopItemPopupMode.REPAIR;
        this.shopItemPopup.item = target.data;
        this.shopItemPopup.show();
        this.shopItemPopup.onYes = () => {
            this.communicator.sendMessage(RequestType.SHOP_ACTION, {
                action: ActionType.REPAIR,
                itemUid: target.data.uid!,
            } as ActionRequestData);
            this.communicator.sendMessage(RequestType.SHOP_STATUS);
            this.communicator.sendMessage(RequestType.USER_STATUS);
        };
    }

    protected updateRepairAllButton(): void {
        const price = this.totalRepairPrice();
        if (!price.coins && !price.ruby) {
            this.btnRepairAll.disable();
        } else {
            this.btnRepairAll.enable();
        }
    }

    protected onRepairAll(): void {
        const price = this.totalRepairPrice();
        const item = { repairPrice: price, code: 'armory-gear' };
        this.shopItemPopup.mode = ShopItemPopupMode.REPAIR_ALL;
        this.shopItemPopup.item = item as any as InventoryItem;
        this.shopItemPopup.show();
        this.shopItemPopup.onYes = () => {
            this.communicator.sendMessage(RequestType.SHOP_ACTION, {
                action: ActionType.REPAIR_ALL,
            } as ActionRequestData);
            this.communicator.sendMessage(RequestType.SHOP_STATUS);
            this.communicator.sendMessage(RequestType.USER_STATUS);
        }
    }

    protected totalRepairPrice(): UnitBooty {
        const price: UnitBooty = { coins: 0, ruby: 0 };
        this.unitItems.forEach(i => {
            price.coins += (i.data as any).repairPrice?.coins ?? 0;
            price.ruby += (i.data as any).repairPrice?.ruby ?? 0;
        });
        return price;
    }

    protected onShopItemClick(target: ItemIcon): void {
        this.shopItemPopup.mode = ShopItemPopupMode.BUY;
        this.shopItemPopup.item = target.data;
        this.shopItemPopup.show();
        this.shopItemPopup.onYes = (quantity) => {
            this.communicator.sendMessage(RequestType.SHOP_ACTION, {
                action: ActionType.BUY,
                itemUid: target.data.uid!,
                quantity,
            } as ActionRequestData);
            this.communicator.sendMessage(RequestType.SHOP_STATUS);
            this.communicator.sendMessage(RequestType.USER_STATUS);
            if (target.data.type === ItemType.WEAPON || target.data.type === ItemType.ARMOR) {
                this.tips.showTip(GameTipKey.ENCHANT_GEAR);
            }
        }
    }

    protected previousUnit(): void {
        let n = (USER_CLASSES.indexOf(this.state.userState.playerInfo.class) + 1) % USER_CLASSES.length;
        this.communicator.sendMessage(RequestType.SWITCH_UNIT, {
            class: USER_CLASSES[n],
        } as SwitchUnitRequestData);
        this.communicator.sendMessage(RequestType.SHOP_STATUS);
        this.communicator.sendMessage(RequestType.USER_STATUS);
        this.communicator.sendMessage(RequestType.QUESTS_STATUS);
    }

    protected nextUnit(): void {
        let n = (USER_CLASSES.indexOf(this.state.userState.playerInfo.class) + USER_CLASSES.length - 1) % USER_CLASSES.length;
        this.communicator.sendMessage(RequestType.SWITCH_UNIT, {
            class: USER_CLASSES[n],
        } as SwitchUnitRequestData);
        this.communicator.sendMessage(RequestType.SHOP_STATUS);
        this.communicator.sendMessage(RequestType.USER_STATUS);
        this.communicator.sendMessage(RequestType.QUESTS_STATUS);
    }

    protected onUnitIconClick() {
        SoundService.play(SoundName.CLICK);
        this.customization.update(USER_CLASSES_SKINS[this.state.userState.playerInfo.class], this.unitIcon.icon);
        this.customization.show();
        this.customization.onSelect = (skin) => {
            if (this.unitIcon.icon === skin) return;
            this.communicator.sendMessage(RequestType.CONFIGURATION_ACTION, {
                action: ActionType.CUSTOMIZE,
                customization: { skin }
            } as ActionRequestData);
            this.communicator.sendMessage(RequestType.USER_STATUS);
        }
    }
}
