import { ComponentResizeConfig } from '../component/Component';
import { Position } from '../domain/domain';

export const USER_CLASSES: string[] = [
    'warrior',
    'barbarian',
    'mage',
    'ranger',
];

export const USER_CLASSES_SKINS: { [clazz: string]: string[] } = {
    'warrior': ['warrior', 'warrior-02', 'warrior-03', 'warrior-04'],
    'barbarian': ['barbarian', 'barbarian-02', 'barbarian-03', 'barbarian-04'],
    'mage': ['mage', 'mage-02', 'mage-03', 'mage-04'],
    'ranger': ['ranger', 'ranger-02', 'ranger-03', 'ranger-04'],
};

export const BASE_UNIT_DESCRIPTIONS: { [key: string]: any } = {
    warrior: {
        name: "Warrior",
        code: "warrior",
        description: "A disciplined fighter from the noble elite, a master of sword and shield. They bears the bitter memory of sieges and broken banners, standing immovable while empires rot around his feet.",
        stats: {
            progress: {
                level: 1
            },
            baseAttributes: {
                health: 75,
                stamina: 75,
                mana: 0,
                actionPoints: 9
            },
            attributes: {
                strength: 8,
                physique: 8,
                agility: 3,
                endurance: 7,
                intelligence: 2,
                initiative: 2,
                luck: 5
            },
            resistance: {
                stabbing: 4,
                cutting: 4,
                crushing: 4,
                fire: 0,
                cold: 0,
                lightning: 0,
                acid: 0,
                poison: 0,
                exhaustion: 3,
                manaDrain: 0,
                bleeding: 3,
                fear: 5,
                curse: 2,
                madness: 2
            },
        },
        inventory: {
            descriptor: [
                {
                    code: "fist-01"
                },
                {
                    code: "sword-01",
                },
                {
                    code: "rag-armor-01",
                },
                {
                    code: "health-potion-01",
                    quantity: 5
                },
                {
                    code: "stamina-potion-01",
                    quantity: 5
                },
                {
                    code: "provision-ham-01",
                    quantity: 5
                }
            ]
        },
    },
    barbarian: {
        name: "Barbarian",
        code: "barbarian",
        description: "A hulking brute from the frozen wastes, wielding axe and fury in equal measure. Scarred and relentless, they walks like a storm, each swing a funeral bell for fallen keeps; his laughter tastes of iron and frost.",
        stats: {
            progress: {
                level: 1
            },
            baseAttributes: {
                health: 80,
                stamina: 80,
                mana: 0,
                actionPoints: 9
            },
            attributes: {
                strength: 10,
                physique: 8,
                agility: 2,
                endurance: 10,
                intelligence: 0,
                initiative: 0,
                luck: 5
            },
            resistance: {
                stabbing: 5,
                cutting: 5,
                crushing: 5,
                fire: 0,
                cold: 8,
                lightning: 0,
                acid: 0,
                poison: 0,
                exhaustion: 5,
                manaDrain: 0,
                bleeding: 2,
                fear: 5,
                curse: 0,
                madness: 0
            },
        },
        inventory: {
            descriptor: [
                {
                    code: "fist-01"
                },
                {
                    code: "axe-01",
                },
                {
                    code: "rag-armor-01",
                },
                {
                    code: "health-potion-01",
                    quantity: 5
                },
                {
                    code: "stamina-potion-01",
                    quantity: 3
                },
                {
                    code: "provision-ham-01",
                    quantity: 3
                }
            ]
        },
    },
    ranger: {
        name: "Ranger",
        code: "ranger",
        description: "A swift archer of the wilds, deadly with bow and blade. Haunted by hollowed woods and moonlit tracks, they slip like smoke between ruined trees, each arrow a clean, whispered verdict against the dark.",
        stats: {
            progress: {
                level: 1
            },
            baseAttributes: {
                health: 50,
                stamina: 50,
                mana: 0,
                actionPoints: 9
            },
            attributes: {
                strength: 5,
                physique: 5,
                agility: 8,
                endurance: 5,
                intelligence: 2,
                initiative: 7,
                luck: 5
            },
            resistance: {
                stabbing: 3,
                cutting: 3,
                crushing: 3,
                fire: 0,
                cold: 0,
                lightning: 0,
                acid: 3,
                poison: 5,
                exhaustion: 0,
                manaDrain: 0,
                bleeding: 5,
                fear: 0,
                curse: 0,
                madness: 0
            },
        },
        inventory: {
            descriptor: [
                {
                    code: "fist-01"
                },
                {
                    code: "bow-01",
                },
                {
                    code: "dagger-01"
                },
                {
                    code: "arrow-01",
                    quantity: 30
                },
                {
                    code: "rag-armor-01",
                },
                {
                    code: "health-potion-01",
                    quantity: 5
                },
                {
                    code: "stamina-potion-01",
                    quantity: 5
                },
                {
                    code: "provision-ham-01",
                    quantity: 3
                }
            ]
        },

    },
    mage: {
        name: "Mage",
        code: "mage",
        description: "A scholarly sorcerer wielding arcane forces, bending magic to their will. Keeper of ash-black tomes and forbidden runes, they trade warmth for insight and call cold stars down into mortal flesh to learn what nightmares whisper.",
        stats: {
            progress: {
                level: 1
            },
            baseAttributes: {
                health: 50,
                stamina: 50,
                mana: 75,
                actionPoints: 9
            },
            attributes: {
                strength: 2,
                physique: 2,
                agility: 5,
                endurance: 3,
                intelligence: 8,
                initiative: 8,
                luck: 8
            },
            resistance: {
                stabbing: 0,
                cutting: 0,
                crushing: 0,
                fire: 5,
                cold: 5,
                lightning: 5,
                acid: 0,
                poison: 0,
                exhaustion: 0,
                manaDrain: 5,
                bleeding: 0,
                fear: 0,
                curse: 5,
                madness: 5
            },
        },
        inventory: {
            descriptor: [
                {
                    code: "fist-01"
                },
                {
                    code: "sorcerer-staff-01",
                },
                {
                    code: "fire-charge-01",
                    quantity: 30,
                },
                {
                    code: "plasma-touch-01"
                },
                {
                    code: "rag-armor-01",
                },
                {
                    code: "health-potion-01",
                    quantity: 3
                },
                {
                    code: "mana-potion-01",
                    quantity: 5
                },
                {
                    code: "provision-wine-01",
                    quantity: 3
                },
                {
                    code: "provision-ham-01",
                    quantity: 3
                },
            ]
        },
    },
    "villager-01": {
        name: "Villager",
        code: "villager-01",
        class: "opportunist",
        description: "Once a simple villager, he now wanders the shadowed roads with a nameless hunger for danger. The harvest moon revealed a restless spirit beneath his weathered skin as he answers the call of ruined keeps and blood-soaked bargains.",
        stats: {
            progress: {
                level: 1
            },
            baseAttributes: {
                health: 75,
                stamina: 75,
                actionPoints: 9
            },
            attributes: {
                strength: 6,
                physique: 5,
                agility: 3,
                endurance: 5,
                intelligence: 1,
                initiative: 3,
                luck: 5
            },
            resistance: {
                stabbing: 0,
                cutting: 0,
                crushing: 0,
                fire: 0,
                cold: 0,
                lightning: 0,
                acid: 0,
                poison: 0,
                exhaustion: 0,
                manaDrain: 0,
                bleeding: 0,
                fear: 0,
                curse: 0,
                madness: 0
            }
        }
    },
    "soldier-01": {
        name: "Soldier",
        code: "soldier-01",
        class: "opportunist",
        description: "A once-proud royal guard, now scarred and soured by endless nights hunting infernal horrors. His blade still remembers the discipline of the king's service, but his eyes hold the cold resolve of one who has stared into the abyss and refused to blink.",
        stats: {
            progress: {
                level: 5
            },
            baseAttributes: {
                health: 120,
                stamina: 100,
                actionPoints: 10
            },
            attributes: {
                strength: 10,
                physique: 10,
                agility: 7,
                endurance: 12,
                intelligence: 4,
                initiative: 4,
                luck: 5
            },
            resistance: {
                stabbing: 5,
                cutting: 5,
                crushing: 5,
                fire: 0,
                cold: 0,
                lightning: 0,
                acid: 0,
                poison: 0,
                exhaustion: 3,
                manaDrain: 0,
                bleeding: 3,
                fear: 5,
                curse: 2,
                madness: 2
            }
        }
    },
    "knight-01": {
        name: "Knight",
        code: "knight-01",
        class: "opportunist",
        booty: {},
        achievements: {},
        quests: {},
        description: "Once the princess's personal guard, now a haunted avenger burdened by failure and fire. His oath has turned to bitter steel, and he stalks the shadows seeking the Dragon's blood and the salvation of his own damned soul.",
        stats: {
            progress: {
                level: 10
            },
            baseAttributes: {
                health: 180,
                stamina: 150,
                actionPoints: 9
            },
            attributes: {
                strength: 18,
                physique: 15,
                agility: 12,
                endurance: 16,
                intelligence: 9,
                initiative: 11,
                luck: 5
            },
            resistance: {
                stabbing: 7,
                cutting: 7,
                crushing: 7,
                fire: 4,
                cold: 4,
                lightning: 4,
                acid: 0,
                poison: 4,
                exhaustion: 7,
                manaDrain: 0,
                bleeding: 7,
                fear: 10,
                curse: 10,
                madness: 10
            }
        }
    }
};

export const SCENARIO_IDS = {
    TRAINING: 'scenario-training',
    FORGOTTEN_RUINS: 'forgotten-ruins-01',
    CURSED_SWAMP: 'cursed-swamp-01',
    DEMONIC_FOREST: 'demonic-forest-01',
    ORCS_CAMP: 'orcs-camp-01',
    DRAGONS_LAIR: 'dragons-lair-01',
}

export const ACHIEVEMENT_IDS = {
    TRAINING_COMPLETED: 'training-completed',
    FIRST_BLOOD: 'first-blood',
}

export const QUEST_IDS = {
    QUEST_TRAINING: 'quest-training',
}

export const FLOOR_TILES: any = {
    [SCENARIO_IDS.TRAINING]: 'tile-floor-04',
    [SCENARIO_IDS.FORGOTTEN_RUINS]: 'tile-floor-01',
    [SCENARIO_IDS.CURSED_SWAMP]: 'tile-floor-02',
    [SCENARIO_IDS.DEMONIC_FOREST]: 'tile-floor-05',
    [SCENARIO_IDS.ORCS_CAMP]: 'tile-floor-04',
    [SCENARIO_IDS.DRAGONS_LAIR]: 'tile-floor-03',
};

export const RESIZE_CONFIG: ComponentResizeConfig = {
    contentHeight: 680,
    contentWidth: 1100,
    maxScale: 2,
    minScale: 1,
}

export const SPOT_COMPLETE_UNIT_POSITIONS: Position[] = [
    { x: 2, y: 1 },
    { x: 0, y: 1 },
    { x: 1, y: 0 },
    { x: 1, y: 2 },
];