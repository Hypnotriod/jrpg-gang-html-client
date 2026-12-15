import { Howl } from 'howler';

export enum MusicName {
    DRONE_MAIN = 'drone_main',
    DRONE_CAVE = 'drone_cave',
}

export enum SoundName {
    BUFF = 'buff',
    CLICK = 'click',
    DEATH = 'death',
    DENIED = 'denied',
    EQUIP = 'equip',
    HIT = 'hit',
    MISS = 'miss',
    END_ROUND_DAMAGE = 'end_round_damage',
    FIREBALL = 'fireball',
    LIGHTNING = 'lightning',
    ICE = 'ice',
    POISON = 'poison',
    ACID = 'acid',
    DEBUFF = 'debuff',
    MOVE = 'move',
    TREASURE = 'treasure',
    REPAIR = 'repair',
    STUNNED = 'stunned',
    GAME_OVER = 'game_over',
    HORN = 'horn',
    BATTLE_START = 'battle_start',
    DOOR = 'door',
    CAMPFIRE = 'campfire',
    COMPLETE = 'complete',
    BROOM = 'broom',
    WASHING = 'washing',
    BOOK = 'book',
    CHICKEN_HUNTING = 'chicken_hunting',
    PROSPECTING = 'prospecting',
    ARM_WRESTLING = 'arm_wrestling',
    DICE_ROLLING = 'dice_rolling',
    CLOCK_TICK = 'clock_tick',
    BELL = 'bell',
    ACHIEVEMENT = 'achievement',
    LEVEL_UP = 'level_up',
    SKILL_UP = 'skill_up',
    QUEST_COMPLETE = 'quest_complete',
    FOOD = 'food',
    PAGE_TURN = 'page_turn',
    WOODS_WALK = 'woods_walk',
    COINS_IN_A_CAN = 'coins_in_a_can',
    LAUNDRY_HAND_WASH = 'laundry_hand_wash',
}

export const JOB_SOUND: { [key: string]: SoundName } = {
    'job-begging-01': SoundName.COINS_IN_A_CAN,
    'job-clean-01': SoundName.BROOM,
    'job-clean-02': SoundName.WASHING,
    'job-laundry-01': SoundName.LAUNDRY_HAND_WASH,
    'job-gather-herbs-01': SoundName.WOODS_WALK,
    'job-library-01': SoundName.BOOK,
    'job-chicken-chase-01': SoundName.CHICKEN_HUNTING,
    'job-mining-01': SoundName.PROSPECTING,
    'job-arm-wrestling-01': SoundName.ARM_WRESTLING,
    'job-dice-rolling-01': SoundName.DICE_ROLLING,
}

export class SoundService {
    private static _muted: boolean = false;
    private static _soundVolume: number = 1;
    private static _musicVolume: number = 1;
    private static readonly sounds: { [Key in SoundName]?: Howl } & { [Key in MusicName]?: Howl } = {};

    public static get soundVolume(): number {
        return SoundService._soundVolume;
    }

    public static set soundVolume(value: number) {
        SoundService._soundVolume = value;
        if (this._muted) return;
        Object.values(SoundName).forEach(k => this.sounds[k]?.volume(value));
    }

    public static get musicVolume(): number {
        return SoundService._musicVolume;
    }

    public static set musicVolume(value: number) {
        SoundService._musicVolume = value;
        if (this._muted) return;
        Object.values(MusicName).forEach(k => this.sounds[k]?.volume(value));
    }

    public static get muted(): boolean {
        return SoundService._muted;
    }

    public static set muted(value: boolean) {
        SoundService._muted = value;
        Object.values(SoundName).forEach(k => this.sounds[k]?.volume(value ? 0 : this._soundVolume));
        Object.values(MusicName).forEach(k => this.sounds[k]?.volume(value ? 0 : this._musicVolume));
    }

    public static initialize(): void {
        SoundService.sounds[SoundName.BUFF] = new Howl({ src: ['assets/sounds/buff.mp3'] });
        SoundService.sounds[SoundName.CLICK] = new Howl({ src: ['assets/sounds/click.mp3'] });
        SoundService.sounds[SoundName.DEATH] = new Howl({ src: ['assets/sounds/death.mp3'] });
        SoundService.sounds[SoundName.DENIED] = new Howl({ src: ['assets/sounds/denied.mp3'] });
        SoundService.sounds[SoundName.EQUIP] = new Howl({ src: ['assets/sounds/equip.mp3'] });
        SoundService.sounds[SoundName.HIT] = new Howl({ src: ['assets/sounds/hit.mp3'] });
        SoundService.sounds[SoundName.MISS] = new Howl({ src: ['assets/sounds/miss.mp3'] });
        SoundService.sounds[SoundName.END_ROUND_DAMAGE] = new Howl({ src: ['assets/sounds/end_round_damage.mp3'] });
        SoundService.sounds[SoundName.FIREBALL] = new Howl({ src: ['assets/sounds/fireball.mp3'] });
        SoundService.sounds[SoundName.LIGHTNING] = new Howl({ src: ['assets/sounds/lightning.mp3'] });
        SoundService.sounds[SoundName.ICE] = new Howl({ src: ['assets/sounds/ice.mp3'] });
        SoundService.sounds[SoundName.POISON] = new Howl({ src: ['assets/sounds/poison.mp3'] });
        SoundService.sounds[SoundName.ACID] = new Howl({ src: ['assets/sounds/acid.mp3'] });
        SoundService.sounds[SoundName.DEBUFF] = new Howl({ src: ['assets/sounds/debuff.mp3'] });
        SoundService.sounds[SoundName.MOVE] = new Howl({ src: ['assets/sounds/move.mp3'] });
        SoundService.sounds[SoundName.TREASURE] = new Howl({ src: ['assets/sounds/treasure.mp3'] });
        SoundService.sounds[SoundName.REPAIR] = new Howl({ src: ['assets/sounds/repair.mp3'] });
        SoundService.sounds[SoundName.STUNNED] = new Howl({ src: ['assets/sounds/stunned.mp3'] });
        SoundService.sounds[SoundName.GAME_OVER] = new Howl({ src: ['assets/sounds/game_over.mp3'] });
        SoundService.sounds[SoundName.HORN] = new Howl({ src: ['assets/sounds/horn.mp3'] });
        SoundService.sounds[SoundName.BATTLE_START] = new Howl({ src: ['assets/sounds/battle_start.mp3'] });
        SoundService.sounds[SoundName.DOOR] = new Howl({ src: ['assets/sounds/door.mp3'] });
        SoundService.sounds[SoundName.CAMPFIRE] = new Howl({ src: ['assets/sounds/campfire.mp3'] });
        SoundService.sounds[SoundName.COMPLETE] = new Howl({ src: ['assets/sounds/complete.mp3'] });
        SoundService.sounds[SoundName.BROOM] = new Howl({ src: ['assets/sounds/broom.mp3'] });
        SoundService.sounds[SoundName.WASHING] = new Howl({ src: ['assets/sounds/washing.mp3'] });
        SoundService.sounds[SoundName.BOOK] = new Howl({ src: ['assets/sounds/book.mp3'] });
        SoundService.sounds[SoundName.CHICKEN_HUNTING] = new Howl({ src: ['assets/sounds/chicken_hunting.mp3'] });
        SoundService.sounds[SoundName.PROSPECTING] = new Howl({ src: ['assets/sounds/prospecting.mp3'] });
        SoundService.sounds[SoundName.ARM_WRESTLING] = new Howl({ src: ['assets/sounds/arm_wrestling.mp3'] });
        SoundService.sounds[SoundName.DICE_ROLLING] = new Howl({ src: ['assets/sounds/dice_rolling.mp3'] });
        SoundService.sounds[SoundName.CLOCK_TICK] = new Howl({ src: ['assets/sounds/clock_tick.mp3'] });
        SoundService.sounds[SoundName.BELL] = new Howl({ src: ['assets/sounds/bell.mp3'] });
        SoundService.sounds[SoundName.ACHIEVEMENT] = new Howl({ src: ['assets/sounds/achievement.mp3'] });
        SoundService.sounds[SoundName.LEVEL_UP] = new Howl({ src: ['assets/sounds/level_up.mp3'] });
        SoundService.sounds[SoundName.SKILL_UP] = new Howl({ src: ['assets/sounds/skill_up.mp3'] });
        SoundService.sounds[SoundName.QUEST_COMPLETE] = new Howl({ src: ['assets/sounds/quest_complete.mp3'] });
        SoundService.sounds[SoundName.FOOD] = new Howl({ src: ['assets/sounds/food.mp3'] });
        SoundService.sounds[SoundName.PAGE_TURN] = new Howl({ src: ['assets/sounds/page_turn.mp3'] });
        SoundService.sounds[SoundName.WOODS_WALK] = new Howl({ src: ['assets/sounds/woods_walk.mp3'] });
        SoundService.sounds[SoundName.COINS_IN_A_CAN] = new Howl({ src: ['assets/sounds/coins_in_a_can.mp3'] });
        SoundService.sounds[SoundName.LAUNDRY_HAND_WASH] = new Howl({ src: ['assets/sounds/laundry_hand_wash.mp3'] });
        SoundService.sounds[MusicName.DRONE_MAIN] = new Howl({ src: ['assets/sounds/drone_main.mp3'] });
        SoundService.sounds[MusicName.DRONE_CAVE] = new Howl({ src: ['assets/sounds/drone_cave.mp3'] });
    }

    public static play(name: SoundName | MusicName, options?: {
        delay?: number,
        loop?: boolean;
        rate?: number,
        skipIfPlaying?: boolean,
    }): void {
        const sound = SoundService.sounds[name];
        if (!sound) return;
        if (sound.playing() && ((options?.rate ?? 0) > sound.seek() || options?.skipIfPlaying)) return;
        sound.loop(options?.loop ?? false);
        sound.stop();
        const volume = Object.values(MusicName).includes(name as MusicName) ? SoundService.musicVolume : SoundService.soundVolume;
        sound.volume(SoundService._muted ? 0 : (volume ?? 1));
        if (options?.delay) {
            window.setTimeout(() => sound.play(), options.delay * 1000);
            return;
        }
        sound.play();
    }

    public static stop(name: SoundName | MusicName, options?: { fade?: number }): void {
        const sound = SoundService.sounds[name];
        if (!sound || !sound.seek()) return;
        if (options?.fade) {
            sound.fade(1, 0, options.fade);
            window.setTimeout(() => sound.stop(), options.fade * 1000);
        } else {
            sound.stop();
        }
    }
}
