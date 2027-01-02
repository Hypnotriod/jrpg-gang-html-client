import { SCENARIO_IDS } from './Configuration';

export type ScenarioPopupConfig = {
    message: string;
    icon: string;
};

export const SCENARIO_POPUPS: { [key: string]: { [key: number]: ScenarioPopupConfig[] } } = {
    [SCENARIO_IDS.FORGOTTEN_RUINS]: {
        8: [
            { icon: 'death-01', message: "You have come far, mortals, but every road ends at my door.<br>Kneel, and I shall make your passing merciful." },
            { icon: 'death-01', message: "Struggle as you may, your names are already fading.<br>Soon, even the grave shall forget you." },
            { icon: 'death-01', message: "You bring defiance to the one who has silenced every king.<br>Let us see how loudly your courage screams." },
        ]
    },
    [SCENARIO_IDS.CURSED_SWAMP]: {
        8: [
            { icon: 'hydra-01', message: "Three throats sing for your blood, and each breath brings you closer to the swamp.<br>Which of you shall feed us first?" },
            { icon: 'hydra-01', message: "You came hunting a beast, yet even now the mire is swallowing your footsteps.<br>Your hunt is already lost." },
            { icon: 'hydra-01', message: "Cut one head and another rises to devour you.<br>There is no mercy here, only teeth and endless hunger." },
        ]
    },
    [SCENARIO_IDS.DEMONIC_FOREST]: {
        7: [
            { icon: 'forest-witch-01', message: "Little heroes, the forest has fed upon your courage since you entered.<br>Soon, its roots shall drink your blood." },
            { icon: 'forest-witch-01', message: "You carry steel and prayers, but the trees know your secrets.<br>None leave my wood unchanged." },
            { icon: 'forest-witch-01', message: "Come closer, brave ones, and let me pluck the final hope from your hearts like a rotten blossom." },
        ]
    },
    [SCENARIO_IDS.ORCS_CAMP]: {
        6: [
            { icon: 'orc-commander-01', message: "You march into my camp with noble banners and empty bravado.<br>I shall hang both above the gates." },
            { icon: 'orc-commander-01', message: "My warriors have broken stronger heroes than you.<br>Surrender now, and perhaps I will let you die quickly." },
            { icon: 'orc-commander-01', message: "Hear the war drums, little warriors.<br>Your bones will become the next beat of their song." },
        ]
    },
    [SCENARIO_IDS.DRAGONS_LAIR]: {
        9: [
            { icon: 'dragon-01', message: "You trespass beneath wings older than your kingdoms.<br>I shall make ashes of your names and trophies of your bones." },
            { icon: 'dragon-01', message: "So small, so loud, and already trembling.<br>Kneel before my fire, and I may grant you a swift end." },
            { icon: 'dragon-01', message: "Your courage is a candle in the dark, heroes.<br>Watch it gutter beneath my breath." },
        ]
    },
};