export interface PlayerInfo {
    playerId: string;
    nickname: string;
    class: string;
    code: string;
    level: number;
    customization?: UnitCustomization;
    unitUid?: number;
    isOffline?: boolean;
    isReady?: boolean;
    isGuest?: boolean;
}

export interface RoomInfo {
    uid: number;
    scenario: GameScenarioConfig;
    host: PlayerInfo;
    joinedUsers: PlayerInfo[];
    mercenaries: PlayerInfo[];
    blockedPlayerIds?: string[];
    inactive?: boolean;
}

export interface GameScenarioConfig {
    id: string;
    name: string;
    description: string;
    capacity: number;
    requirements: UnitRequirements;
}

export interface UnitBooty {
    coins: number;
    ruby?: number;
}

export interface UnitState {
    health: number;
    stamina: number;
    mana: number;
    actionPoints: number;
    stress?: number;
    isStunned?: boolean;
    waitingOrder?: number;
}

export interface Damage {
    stabbing?: number;
    cutting?: number;
    crushing?: number;
    fire?: number;
    cold?: number;
    lightning?: number;
    acid?: number;
    poison?: number;
    exhaustion?: number;
    manaDrain?: number;
    bleeding?: number;
    fear?: number;
    curse?: number;
    madness?: number;
    isCritical?: boolean;
    isCriticalMiss?: boolean;
    withStun?: boolean;
}

export interface UnitBaseAttributes {
    health: number;
    stamina: number;
    mana: number;
    actionPoints: number;
}

export interface UnitAttributes {
    strength: number;
    physique: number;
    agility: number;
    endurance: number;
    intelligence: number;
    initiative: number;
    luck: number;
}

export interface UnitRequirements extends UnitAttributes {
    level?: number;
    class?: string;
    achievements?: UnitAchievements;
    quests?: UnitQuests;
}

export interface UnitResistance extends Damage {
}

export interface UnitRecovery extends UnitState, Damage {
}

export interface UnitModification {
    baseAttributes?: UnitBaseAttributes;
    attributes?: UnitAttributes;
    resistance?: UnitResistance;
    damage?: Damage;
    recovery?: UnitRecovery;
}

export interface DamageImpact extends Damage {
    duration?: number;
    chance?: number;
    deviation?: number;
}

export interface UnitModificationImpact extends UnitModification {
    duration?: number;
    chance?: number;
    deviation?: number;
}

export enum ItemType {
    ARMOR = 'armor',
    WEAPON = 'weapon',
    MAGIC = 'magic',
    DISPOSABLE = 'disposable',
    AMMUNITION = 'ammunition',
    PROVISION = 'provision',
    EQUIPMENT_UPGRADE = 'upgrade',
    NONE = 'none',
}

export interface Item {
    uid?: number;
    code: string;
    name: string;
    type: ItemType;
    canBeThrownAway: boolean;
    canBeSold: boolean;
    price: UnitBooty;
    description?: string;
}

export enum EquipmentSlot {
    HEAD = 'head',
    NECK = 'neck',
    BODY = 'body',
    HAND = 'hand',
    LEG = 'leg',
    WEAPON = 'weapon',
}

export enum UpgradeKind {
    ARMOR = 'armor',
    WEAPON = 'weapon',
}

export interface Upgrade extends Item {
    kind: UpgradeKind,
    modification?: UnitModification;
    damage?: DamageImpact[];
    useCost?: UnitBaseAttributes;
    requirements?: UnitRequirements;
}

export interface Equipment extends Item {
    wearout: number;
    durability: number;
    slot: EquipmentSlot;
    slotsNumber: number;
    equipped?: boolean;
    requirements?: UnitRequirements;
    modification?: UnitModification[];
    upgrades?: Upgrade[];
    upgradesNumber?: number;
}

export interface ActionRange {
    minimumX?: number;
    maximumX?: number;
    minimumY?: number;
    maximumY?: number;
    radius?: number;
}

export interface Weapon extends Equipment {
    ammunitionKind?: string;
    range: ActionRange;
    useCost: UnitBaseAttributes;
    damage: DamageImpact[];
    spread?: Position[];
}

export interface Magic extends Item {
    requirements?: UnitRequirements;
    range: ActionRange;
    useCost: UnitBaseAttributes;
    damage?: DamageImpact[];
    modification?: UnitModificationImpact[];
    spread?: Position[];
}

export interface Armor extends Equipment {
}

export interface Disposable extends Item {
    quantity?: number;
    range: ActionRange;
    damage?: DamageImpact[];
    modification?: UnitModificationImpact[];
    spread?: Position[];
}

export interface Ammunition extends Item {
    equipped?: boolean;
    kind: string;
    quantity?: number;
    damage?: DamageImpact[];
}

export interface Provision extends Item {
    quantity?: number;
    recovery: UnitRecovery;
}

export type InventoryItem = Weapon | Disposable | Ammunition | Provision | Magic | Armor;

export interface UnitInventoryDescriptor {
    code: string;
    quantity?: number;
    equipped?: boolean;
    wearout?: number;
    requirements?: UnitRequirements;
}

export interface UnitInventory {
    weapon?: Weapon[];
    magic?: Magic[];
    armor?: Armor[];
    disposable?: Disposable[];
    ammunition?: Ammunition[];
    provision?: Provision[];
    upgrade?: Upgrade[];
    descriptor?: UnitInventoryDescriptor[];
}

export interface Position {
    x: number;
    y: number;
}

export interface UnitProgress {
    level: number;
    experience: number;
    experienceNext?: number;
    attributesPoints?: number;
    baseAttributesPoints?: number;
}

export interface UnitStats {
    progress: UnitProgress;
    baseAttributes: UnitBaseAttributes;
    attributes: UnitAttributes;
    resistance: UnitResistance;
}

export enum UnitQuestStatus {
    INACTIVE = 'inactive',
    ACTIVE = 'active',
    COMPLETED = 'completed',
    FAILED = 'failed',
}

export interface UnitCustomization {
    skin?: string;
}

export type UnitAchievements = { [key: string]: number };

export type UnitQuests = { [key: string]: UnitQuestStatus };

export interface Unit {
    uid?: number;
    code?: string;
    class?: string;
    name: string;
    booty: UnitBooty;
    state: UnitState;
    stats: UnitStats;
    damage?: DamageImpact[];
    modification?: UnitModificationImpact[];
    inventory: UnitInventory;
    slots: { [key: string]: number };
    achievements: UnitAchievements;
    quests: { [key: string]: UnitQuestStatus };
    position: Position;
    description?: string;
    customization?: UnitCustomization;
}

export enum GameUnitFaction {
    PARTY = 0,
    ENEMY = 1,
}

export interface GameUnit extends Unit {
    faction: GameUnitFaction;
    playerInfo?: PlayerInfo;
    isDead?: boolean;
}

export interface Mercenary extends Unit {
    price?: UnitBooty;
    requirements?: UnitRequirements;
}

export interface MercenariesStatus {
    mercenaries: Mercenary[];
}

export interface GameShopStatus {
    items: UnitInventory;
    purchase: { [key: string]: UnitBooty };
    repair: { [key: string]: UnitBooty };
}

export interface QuestTrigger {
    requirements?: UnitRequirements;
    achievements?: UnitAchievements;
    quests: { [key: string]: UnitQuestStatus };
}

export interface QuestReward extends UnitBooty {
    experience: number;
    achievements?: UnitAchievements;
    items?: UnitInventory;
}

export interface Quest {
    name: string;
    code: string;
    reward: QuestReward;
    activation: QuestTrigger;
    completion: QuestTrigger;
    description?: string;
}

export interface GameQuestStatus extends Quest {
    status: UnitQuestStatus;
}

export interface GameQuestsStatus {
    quests: GameQuestStatus[];
}

export enum GamePhase {
    PREPARE_UNIT = 'prepareUnit',
    READY_FOR_START_ROUND = 'readyForStartRound',
    TAKE_ACTION_AI = 'takeActionAI',
    TAKE_ACTION = 'takeAction',
    RETREAT_ACTION = 'retreatAction',
    ACTION_COMPLETE = 'actionComplete',
    BEFORE_SPOT_COMPLETE = 'beforeSpotComplete',
    SPOT_COMPLETE = 'spotComplete',
    SCENARIO_COMPLETE = 'scenarioComplete',
}

export interface GameState {
    booty: UnitBooty;
    activeUnitsQueue: number[];
    inactiveUnits: number[];
    spotNumber: number;
    spotsTotal: number;
}

export enum CellType {
    SPACE = 0,
    OBSTACLE = 1,
}

export interface Cell {
    code: string;
    factions: GameUnitFaction[];
    type?: CellType;
}

export interface Battlefield {
    matrix: Cell[][];
    units: GameUnit[];
    corpses: GameUnit[];
}

export interface Spot {
    name: string;
    code: string;
    battlefield: Battlefield;
}

export enum ActionType {
    USE = 'use',
    EQUIP = 'equip',
    UNEQUIP = 'unequip',
    PLACE = 'place',
    MOVE = 'move',
    BUY = 'buy',
    SELL = 'sell',
    ACTIVATE = 'activate',
    DEACTIVATE = 'deactivate',
    COMPLETE = 'complete',
    REPAIR = 'repair',
    REPAIR_ALL = 'repairAll',
    UPGRADE = 'upgrade',
    BUY_AND_UPGRADE = 'buyAndUpgrade',
    THROW_AWAY = 'throwAway',
    SKIP = 'skip',
    WAIT = 'wait',
    LEVEL_UP = 'levelUp',
    SKILL_UP = 'skillUp',
    CUSTOMIZE = 'customize',
}

export enum ActionProperty {
    STRENGTH = 'strength',
    PHYSIQUE = 'physique',
    AGILITY = 'agility',
    ENDURANCE = 'endurance',
    INTELLIGENCE = 'intelligence',
    INITIATIVE = 'initiative',
    LUCK = 'luck',
    HEALTH = 'health',
    STAMINA = 'stamina',
    MANA = 'mana',
}

export interface Position {
    x: number;
    y: number;
}

export interface Action {
    action: ActionType;
    uid?: number;
    targetUid?: number;
    itemUid?: number;
    quantity?: number;
    property?: ActionProperty;
    questCode?: string;
    position?: Position;
    customization?: UnitCustomization;
}

export enum ActionResultType {
    ACCOMPLISHED = 'accomplished',
    NOT_ACCOMPLISHED = 'notAccomplished',
    NOT_ALLOWED = 'notAllowed',
    NOT_FOUND = 'notFound',
    NOT_EMPTY = 'notEmpty',
    NOT_EQUIPPED = 'notEquipped',
    NOT_REACHABLE = 'notReachable',
    CANT_USE = 'cantUse',
    OUT_OF_BOUNDS = 'outOfBounds',
    NO_AMMUNITION = 'noAmmunition',
    NOT_COMPATIBLE = 'notCompatible',
    ZERO_QUANTITY = 'zeroQuantity',
    NOT_ENOUGH_SLOTS = 'notEnoughSlots',
    NOT_ENOUGH_RESOURCES = 'notEnoughResources',
    IS_BROKEN = 'isBroken',
}

export interface ActionResult {
    instantDamage?: { [key: number]: Damage[] };
    temporalDamage?: { [key: number]: DamageImpact[] };
    instantRecovery?: { [key: number]: UnitRecovery[] };
    temporalModification?: { [key: number]: UnitModificationImpact[] };
    experience?: { [key: number]: number };
    drop?: { [key: number]: UnitBooty };
    achievements?: { [key: number]: UnitAchievements };
    quests?: { [key: string]: UnitQuestStatus };
    booty?: UnitBooty;
    items?: UnitInventory;
    result: ActionResultType;
}

export interface GameUnitActionResult {
    action: Action;
    result: ActionResult;
}

export interface EndRoundResult {
    damage?: { [key: number]: Damage };
    recovery?: { [key: number]: UnitRecovery };
    experience?: { [key: number]: number };
    drop?: { [key: number]: UnitBooty };
    achievements?: { [key: number]: UnitAchievements };
}

export interface SpotCompleteResult {
    experience?: { [key: number]: number };
    booty?: UnitBooty;
    achievements?: { [key: number]: UnitAchievements };
}

export interface GameEvent {
    phase: GamePhase;
    nextPhase: GamePhase;
    phaseTimeout?: number;
    state: GameState;
    spot: Spot;
    players: PlayerInfo[];
    unitActionResult?: GameUnitActionResult;
    endRoundResult?: EndRoundResult;
    spotCompleteResult?: SpotCompleteResult;
}

export interface PlayerJob {
    name: string;
    code: string;
    reward: string;
    duration: number;
    countdown: number;
    requirements?: UnitRequirements;
    description?: string;
}

export interface EmploymentStatus {
    currentJob?: PlayerJob;
    isInProgress?: boolean;
    isComplete?: boolean;
    timeLeft?: number;
    availableJobs: PlayerJob[];
}

export interface ChatMessage {
    from: string;
    to?: string;
    message: string;
    timestamp: number;
}

export interface ChatParticipant {
    nickname: string;
    unavailable?: boolean;
}

export interface ChatState {
    participants: { [key: string]: ChatParticipant };
    messages: ChatMessage[];
}
