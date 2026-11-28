import { injectable, singleton } from 'tsyringe';
import { ActionRange, GameUnit, Position, Unit, UnitBooty, UnitInventory, Weapon } from '../domain/domain';
import ActionService, { sum } from './ActionService';

@injectable()
@singleton()
export default class GameObjectRenderer {
    constructor(protected readonly actionService: ActionService) { }

    public column(html: string, s: number): string {
        return `<div class="col s${s}" style="width: 230px;">${html}</div>`;
    }

    public row(html: string): string {
        return `<div class="row" style="margin: 0;">${html}</div>`;
    }

    public renderMain(data: any, ignoreHeaders: string[] = []): string {
        let result = '';
        if (data.hint) {
            const hint = data.hint[0] === '!' ? data.hint.slice(1) : data.hint;
            result += `<b><img src="./assets/icons/info.png" style="height:20px; vertical-align: middle; padding-bottom: 3px;" /><span class="${data.hint[0] === '!' ? 'red-text' : 'orange-text'} lighten-1" style="font-size: 13px;">${hint}</span></b><br>`;
        }
        if (data.customization?.skin || data.code) {
            result += `<img src="./assets/icons/${data.customization?.skin ?? data.code}.png" style="width: 96px; height: 96px;"><br>`;
        }
        if (data.name) {
            result += `<span class="purple lighten-1">${data.name}</span><br>`;
        }
        if (data.description) {
            result += `<b><span class="grey-text text-lighten-1">${data.description}</span></b><br>`;
        }
        if (this.isUnitData(data)) {
            if (!this.emptyOrAllFieldsZeros([], '', data.inventory)) {
                result += this.renderInventoryIcons(data.inventory);
            }
            if (data.stats.progress) {
                result += this.keyValue('level', data.stats.progress.level)
                if (data.stats.progress.experience) {
                    if (data.stats.progress.experienceNext) {
                        result += this.keyValue('exp', `${data.stats.progress.experience} / ${data.stats.progress.experienceNext}`);
                    } else {
                        result += this.keyValue('exp', data.stats.progress.experience)
                    }
                }
            }
            if (data.state) {
                result += this.keyValueColor('health', 'red', `${data.state.health} / ${sum(this.actionService.baseAttributeTotalValue(data, 'health'))}`);
                result += this.keyValueColor('stamina', 'green', `${data.state.stamina} / ${sum(this.actionService.baseAttributeTotalValue(data, 'stamina'))}`);
                result += this.keyValueColor('mana', 'blue', `${data.state.mana} / ${sum(this.actionService.baseAttributeTotalValue(data, 'mana'))}`);
                result += this.keyValueColor('action points', 'orange', `${data.state.actionPoints} / ${sum(this.actionService.baseAttributeTotalValue(data, 'actionPoints'))}`);
                result += this.keyValueColor('stress', 'blue-grey', `${data.state.stress ?? 0}`);
                result += data.state.isStunned ? this.keyValue('stunned', data.state.isStunned ? 'yes' : 'no') : '';
            } else {
                result += this.keyValueColor('health', 'red', `${sum(this.actionService.baseAttributeTotalValue(data, 'health'))}`);
                result += this.keyValueColor('stamina', 'green', `${sum(this.actionService.baseAttributeTotalValue(data, 'stamina'))}`);
                result += this.keyValueColor('mana', 'blue', `${sum(this.actionService.baseAttributeTotalValue(data, 'mana'))}`);
                result += this.keyValueColor('action points', 'orange', `${sum(this.actionService.baseAttributeTotalValue(data, 'actionPoints'))}`);
            }
            if (data.damage) {
                result += this.renderObjects(data.damage, [], 'damage', 13);
            }
            if (data.modification) {
                result += this.renderObjects(data.modification, [], 'modification', 2);
            }
            ignoreHeaders.push('upgradesNumber', 'upgrades', 'baseAttributes', 'stats', 'inventory', 'state', 'progress', 'damage', 'modification', 'ai');
        } else {
            ignoreHeaders.push('upgradesNumber', 'upgrades', 'requirements', 'useCost', 'price', 'purchasePrice', 'repairPrice', 'quantity', 'ai');
        }
        if (data.type) {
            result += this.keyValueColor('type', 'blue', data.type);
        }
        if (data.ammunitionKind) {
            result += this.keyValueColor('ammo', 'purple', data.ammunitionKind);
        }
        if (data.kind) {
            result += this.keyValueColor('kind', 'purple', data.kind);
        }
        if (data.slot) {
            result += this.keyValueColor('slot', 'orange', data.slot);
        }
        if (data.slotsNumber) {
            result += this.keyValue('slots', data.slotsNumber);
        }
        if (data.wearout || data.durability) {
            if ((data.wearout ?? 0) >= data.durability) {
                result += this.keyValueColor('wearout', 'blue-grey', `<span class="red-text darken-3">${data.wearout ?? 0}</span>/ ${data.durability}`);
            } else {
                result += this.keyValueColor('wearout', 'blue-grey', `${data.wearout ?? 0} / ${data.durability}`);
            }
        }
        if (data.quantity) {
            result += this.keyValue('quantity', data.quantity);
        }
        if (data.equipped) {
            result += this.keyValue('equipped', data.equipped ? 'yes' : 'no');
        }
        if (data.canBeSold) {
            result += this.keyValue('canBeSold', data.canBeSold ? 'yes' : 'no');
        }
        if ((data.upgradesNumber ?? 0) > (data.upgrades?.length ?? 0)) {
            result += this.keyValue('canBeEnchanted', 'yes');
        }

        return result;
    }

    protected renderInventoryIcons(inventory: UnitInventory): string {
        const inventoryItems = [
            ...(inventory.weapon || []),
            ...(inventory.ammunition || []),
            ...(inventory.magic || []),
            ...(inventory.armor || []),
            ...(inventory.disposable || []),
            ...(inventory.provision || []),
        ];
        const descriptorItems = [...(inventory.descriptor ?? [])];
        return (inventoryItems.length ? inventoryItems : descriptorItems).map(i =>
            (i as Weapon).equipped ?
                `<img src="./assets/icons/${i.code}.png" style="margin-right: 2px; width: 32px; vertical-align: middle; background-color: #2b494e; border-radius: 2px;"/>` :
                `<img src="./assets/icons/${i.code}.png" style="margin-right: 2px; width: 32px; vertical-align: middle;"/>`
        ).join('') + '<br>';
    }

    public renderUpgrades(data: any[]): string {
        return data.map(d => {
            const dmgs: any[] = d.damage ?? [];
            const damage = dmgs.length > 1 ? dmgs.reduce((acc, d, n) => ({ ...acc, [`Damage ${n + 1}`]: d }), {}) : ({ damage: dmgs[0] })
            return this.renderObjects([{ useCost: d.useCost, ...damage, ...(d.modification ?? {}) }], [], d.name, 53);
        }).join('');
    }

    public renderPrice(data: any, unit?: GameUnit, isShopItem: boolean = false) {
        let result = '';
        if (!this.isUnitData(data)) {
            if (data.price && (data.price.coins || data.price.ruby)) {
                const price = ((data.upgrades ?? []) as any[]).reduce((acc, u) => ({
                    coins: (acc.coins ?? 0) + (u.price?.coins ?? 0),
                    ruby: (acc.ruby ?? 0) + (u.price?.ruby ?? 0),
                }), { ...data.price } as UnitBooty);
                if (unit && isShopItem && !this.emptyOrAllFieldsZeros([], '', price)) {
                    result += this.renderShopPriceValue('price', price, unit.booty);
                } else {
                    result += this.renderPriceValue('price', price);
                }
            }
            if (data.purchasePrice) {
                result += this.renderPriceValue('purchasePrice', data.purchasePrice);
            }
            if (data.repairPrice && (data.repairPrice.coins || data.repairPrice.ruby)) {
                if (unit && !this.emptyOrAllFieldsZeros([], '', data.repairPrice)) {
                    result += this.renderShopPriceValue('repairPrice', data.repairPrice, unit.booty);
                } else {
                    result += this.renderPriceValue('repairPrice', data.repairPrice);
                }
            }
        }
        return result;
    }

    protected renderPriceValue(header: string, price: any): string {
        function keyValueIcon(icon: string, value?: number): string {
            return `<img src="./assets/icons/${icon}.png" style="vertical-align: middle; padding-bottom: 2px; width: 12px;" /> ${value || 0} `;
        }
        header = this.capitalize(header);
        let result = `<span class="orange-text text-lighten-1">${header}</span>: `;
        if (price.coins) {
            result += `${keyValueIcon('coin', price.coins)}`;
        }
        if (price.ruby) {
            result += `${keyValueIcon('ruby', price.ruby)}`;
        }
        return result + '<br>';
    }

    protected renderShopPriceValue(header: string, price: any, booty: any): string {
        function keyValueIcon(icon: string, value: number, has: number): string {
            if (has < value) {
                return `<img src="./assets/icons/${icon}.png" style="vertical-align: middle; padding-bottom: 2px; width: 12px;" />
                <span class="red-text" style="padding: 0">${value}</span> `;
            }
            return `<img src="./assets/icons/${icon}.png" style="vertical-align: middle; padding-bottom: 2px; width: 12px;" /> ${value} `;
        }
        header = this.capitalize(header);
        let result = `<span class="orange-text text-lighten-1">${header}</span>: `;
        if (price.coins) {
            result += `${keyValueIcon('coin', price.coins, booty.coins ?? 0)}`;
        }
        if (price.ruby) {
            result += `${keyValueIcon('ruby', price.ruby, booty.ruby ?? 0)}`;
        }
        return result + '<br>';
    }

    public renderItemRequirements(data: any, unit?: GameUnit): string {
        let result = '';
        if (unit && data.requirements && Object.values(data.requirements).some(v => Number(v))) {
            result += this.header('Requirements', 2);
            result += this.keyValueRequired('strength', data.requirements, this.actionService.attributeTotalValue(unit, 'strength'));
            result += this.keyValueRequired('physique', data.requirements, this.actionService.attributeTotalValue(unit, 'physique'));
            result += this.keyValueRequired('agility', data.requirements, this.actionService.attributeTotalValue(unit, 'agility'));
            result += this.keyValueRequired('endurance', data.requirements, this.actionService.attributeTotalValue(unit, 'endurance'));
            result += this.keyValueRequired('intelligence', data.requirements, this.actionService.attributeTotalValue(unit, 'intelligence'));
            result += this.keyValueRequired('initiative', data.requirements, this.actionService.attributeTotalValue(unit, 'initiative'));
            result += this.keyValueRequired('luck', data.requirements, this.actionService.attributeTotalValue(unit, 'luck'));
            result += this.keyValueRequired('level', data.requirements, [unit.stats.progress.level, 0]);
            if (data.requirements.class) {
                result += this.keyValue('class', data.requirements.class);
            }
        }
        return result;
    }

    public renderApplicationRequirements(requirements: any, unit?: GameUnit): string {
        let result = '';
        if (unit && requirements && Object.values(requirements).some(v => Number(v))) {
            result += this.keyValueRequired('strength', requirements, this.actionService.attributeTotalValue(unit, 'strength'));
            result += this.keyValueRequired('physique', requirements, this.actionService.attributeTotalValue(unit, 'physique'));
            result += this.keyValueRequired('agility', requirements, this.actionService.attributeTotalValue(unit, 'agility'));
            result += this.keyValueRequired('endurance', requirements, this.actionService.attributeTotalValue(unit, 'endurance'));
            result += this.keyValueRequired('intelligence', requirements, this.actionService.attributeTotalValue(unit, 'intelligence'));
            result += this.keyValueRequired('initiative', requirements, this.actionService.attributeTotalValue(unit, 'initiative'));
            result += this.keyValueRequired('luck', requirements, this.actionService.attributeTotalValue(unit, 'luck'));
            result += this.keyValueRequired('level', requirements, [unit.stats.progress.level, 0]);
            if (requirements.class) {
                result += this.keyValue('class', requirements.class);
            }
        }
        return result;
    }

    public renderApplicationPrice(price: any, unit?: GameUnit) {
        let result = '';
        if (unit && price && Object.values(price).some(v => Number(v))) {
            result += price.coins ? this.keyValueRequired('coins', price, [unit.booty.coins, 0]) : '';
            result += price.ruby ? this.keyValueRequired('ruby', price, [unit.booty.ruby ?? 0, 0]) : '';
        }
        return result;
    }

    public renderItemUseCost(data: any, unit?: GameUnit): string {
        let result = '';
        if (unit && data.useCost && Object.values(data.useCost).some(v => Number(v))) {
            result += this.header('Use Cost', 43);
            result += this.keyValueRequired('health', data.useCost, [unit.state.health, 0]);
            result += this.keyValueRequired('stamina', data.useCost, [unit.state.stamina, 0]);
            result += this.keyValueRequired('mana', data.useCost, [unit.state.mana, 0]);
            result += this.keyValueRequired('actionPoints', data.useCost, [unit.state.actionPoints || Number.MAX_SAFE_INTEGER, 0]);
        }
        return result;
    }

    public renderAttributes(data: any): string {
        let result = '';
        if (this.isUnitData(data)) {
            result += this.header('Attributes', 1);
            result += this.keyValueExtra('Strength', this.actionService.attributeTotalValue(data, 'strength'));
            result += this.keyValueExtra('Physique', this.actionService.attributeTotalValue(data, 'physique'));
            result += this.keyValueExtra('Agility', this.actionService.attributeTotalValue(data, 'agility'));
            result += this.keyValueExtra('Endurance', this.actionService.attributeTotalValue(data, 'endurance'));
            result += this.keyValueExtra('Intelligence', this.actionService.attributeTotalValue(data, 'intelligence'));
            result += this.keyValueExtra('Initiative', this.actionService.attributeTotalValue(data, 'initiative'));
            result += this.keyValueExtra('Luck', this.actionService.attributeTotalValue(data, 'luck'));
        }
        return result;
    }

    public renderResistance(data: any): string {
        let result = '';
        if (this.isUnitData(data)) {
            result += this.header('Resistance', 1);
            result += this.keyValueExtraResistance('Stabbing', this.actionService.resistanceTotalValue(data, 'stabbing'));
            result += this.keyValueExtraResistance('Cutting', this.actionService.resistanceTotalValue(data, 'cutting'));
            result += this.keyValueExtraResistance('Crushing', this.actionService.resistanceTotalValue(data, 'crushing'));
            result += this.keyValueExtraResistance('Fire', this.actionService.resistanceTotalValue(data, 'fire'));
            result += this.keyValueExtraResistance('Cold', this.actionService.resistanceTotalValue(data, 'cold'));
            result += this.keyValueExtraResistance('Lightning', this.actionService.resistanceTotalValue(data, 'lightning'));
            result += this.keyValueExtraResistance('Acid', this.actionService.resistanceTotalValue(data, 'acid'));
            result += this.keyValueExtraResistance('Poison', this.actionService.resistanceTotalValue(data, 'poison'));
            result += this.keyValueExtraResistance('Exhaustion', this.actionService.resistanceTotalValue(data, 'exhaustion'));
            result += this.keyValueExtraResistance('ManaDrain', this.actionService.resistanceTotalValue(data, 'manaDrain'));
            result += this.keyValueExtraResistance('Bleeding', this.actionService.resistanceTotalValue(data, 'bleeding'));
            result += this.keyValueExtraResistance('Fear', this.actionService.resistanceTotalValue(data, 'fear'));
            result += this.keyValueExtraResistance('Curse', this.actionService.resistanceTotalValue(data, 'curse'));
            result += this.keyValueExtraResistance('Madness', this.actionService.resistanceTotalValue(data, 'madness'));
        }
        return result;
    }

    public render(data: Object, ignoreHeaders: string[] = [], key: string = '', depth: number = 0, header: string = ''): string {
        if (typeof data === 'string' || typeof data === 'number' || typeof data === 'boolean') {
            return this.valueNotZeroOrEmpty(ignoreHeaders, header, key, data as (string | number | boolean));
        } else if (data instanceof Array) {
            return this.renderObjects(data, ignoreHeaders, key, depth);
        } else {
            return this.renderObject(data, ignoreHeaders, key, depth);
        }
    }

    protected isUnitData(data: any): data is Unit {
        return Boolean(data.stats);
    }

    public renderObjects(data: any[], ignoreHeaders: string[], header: string, depth: number): string {
        if (!data || !data.length || this.ignoreKey(ignoreHeaders, header)) { return ''; }
        if (header === 'damage') depth = 13;
        if (header === 'modification') depth = 23;
        if (header === 'spread') {
            return this.renderSpread(data, depth);
        }
        const result = data.reduce((acc, d, i) => acc + '<div class="objects-block">' +
            this.renderObject(d, ignoreHeaders, `${header}` + (data.length > 1 ? ` ${i + 1}` : ''), depth) + '</div>', '');
        return result.toString();
    }

    public renderObject(data: any, ignoreHeaders: string[], header: string, depth: number): string {
        if (!data || this.emptyOrAllFieldsZeros(ignoreHeaders, header, data) || this.ignoreKey(ignoreHeaders, header)) { return ''; }
        if (header === 'range') {
            return this.renderRange(data, depth);
        }
        data = this.patchDeviation(data);
        data = this.patchDuration(data);
        data = this.patchTrueFalse(data);
        data = this.patchChance(data);
        return this.header(header, depth) + Object.keys(data)
            .reduce((acc, key) => acc + this.render(data[key], ignoreHeaders, key, depth + 1, header), '');
    }

    protected renderRange(range: ActionRange, depth: number): string {
        const table = [['purple', '', '', ''], ['purple', '', '', ''], ['purple', '', '', '']]
            .map((row, y) => row.map((v, x) => {
                if (x === 0) return v;
                if (range?.minimumX && range.minimumX > x) return 'grey';
                if (range?.maximumX && range.maximumX < x) return 'grey';
                if (range?.maximumY && range.maximumY < Math.abs(y - 1)) return 'grey';
                return 'green';
            }));
        const result = this.header('range', depth) + '<table class="range-table">' +
            table.flatMap(row => '<tr>' + row.map(v => `<th class="range-cell ${v}"> </th>`).join('') + '</tr>').join('')
            + '</table>';
        return result;
    }

    protected renderSpread(positions: Position[], depth: number): string {
        const table = [['', '', ''], ['', 'orange', ''], ['', '', '']]
            .map((row, y) => row.map((v, x) => {
                x--;
                if (x === 0 && y === 1) return v;
                if (positions.some(p => p.x === x && p.y === y - 1)) {
                    return 'green';
                }
                return 'grey';
            }));
        const result = this.header('spread', depth) + '<table class="spread-table">' +
            table.flatMap(row => '<tr>' + row.map(v => `<th class="range-cell ${v}"> </th>`).join('') + '</tr>').join('')
            + '</table>';
        return result;
    }

    protected patchChance(data: any): any {
        if (!data.chance) return data;
        return { ...data, chance: `${data.chance}%` };
    }

    protected patchDuration(data: any): any {
        if (!data.duration) return data;
        return { ...data, duration: `${data.duration} ${data.duration === 1 ? 'round' : 'rounds'}` };
    }

    protected patchTrueFalse(data: any): any {
        return Object.keys(data).reduce((acc, k) => ({
            ...acc,
            [k]: (String(data[k]) === 'true' ? 'yes' : data[k]),
        }), {});
    }

    protected patchDeviation(data: any): any {
        if (!data.deviation) return data;
        if (data.baseAttributes || data.attributes || data.resistance || data.damage || data.recovery) {
            data.baseAttributes && (data.baseAttributes.deviation = data.deviation);
            data.attributes && (data.attributes.deviation = data.deviation);
            data.resistance && (data.resistance.deviation = data.deviation);
            data.damage && (data.damage.deviation = data.deviation);
            data.recovery && (data.recovery.deviation = data.deviation);
            delete data.deviation;
            return data;
        }
        return Object.keys(data).reduce((acc, k) => {
            if (['chance', 'duration', 'deviation'].some(v => v === k)) {
                return { ...acc, [k]: data[k] };
            }
            return ({ ...acc, [k]: data[k] ? `${data[k]}-${data[k] + data.deviation}` : data[k] });
        }, {});
    }

    public header(value: string, depth: number): string {
        value = this.capitalize(value);
        switch (depth) {
            case 0:
                return '';
            case 1:
                return `<span class="green darken-1">${value}:</span><br>`;
            case 3:
                return `<span class="orange darken-1">${value}:</span><br>`;
            case 13:
                return `<span class="red darken-1">${value}:</span><br>`;
            case 23:
                return `<span class="purple darken-1">${value}:</span><br>`;
            case 33:
                return `<span class="grey darken-1">${value}:</span><br>`;
            case 43:
                return `<span class="pink darken-1">${value}:</span><br>`;
            case 53:
                return `<span class="deep-purple darken-1">${value}:</span><br>`;
            default:
            case 2:
                return `<span class="light-blue darken-1">${value}:</span><br>`;
        }
    }

    protected valueNotZeroOrEmpty(ignoreHeaders: string[], header: string, key: string, value: number | string | boolean | undefined): string {
        return (value || this.isZeroValueKey(header, key)) && !this.ignoreKey(ignoreHeaders, header, key) ? this.keyValue(key, value) : '';
    }

    protected keyValue(key: string, value: number | string | boolean | undefined): string {
        key = this.capitalize(key);
        return `<span class="orange-text text-lighten-1">${key}</span>: ${value}<br>`;
    }

    public keyValueIcon(key: string, icon: string, value?: number): string {
        return `<span class="orange-text text-lighten-1" style="padding: 0;">
            <img src="./assets/icons/${icon}.png" style="vertical-align: middle; padding-bottom: 2px; width: 12px;" />
            ${key}</span> ${value || 0}`;
    }

    protected keyValueExtra(key: string, value: [number, number]): string {
        key = this.capitalize(key);
        return !value[1] ?
            (value[0]
                ? `<span class="orange-text text-lighten-1">${key}</span>: ${value[0]}<br>`
                : `<span class="orange-text text-lighten-1">${key}</span>: <span class="grey-text">${value[0]}</span><br>`
            ) :
            `<span class="orange-text text-lighten-1">${key}</span>: <span class="${value[1] > 0 ? 'green-text' : 'red-text'} text-lighten-2">${Math.max(0, value[0] + value[1])}</span> <br>`;
    }

    protected keyValueExtraResistance(key: string, value: [number, number]): string {
        key = this.capitalize(key);
        if (value[0] >= 1000) {
            return `<span class="orange-text text-lighten-1">${key}</span>: <span class="purple-text text-lighten-2">Immune</span><br>`;
        }
        return !value[1] ?
            (value[0]
                ? `<span class="orange-text text-lighten-1">${key}</span>: ${value[0]}<br>`
                : `<span class="orange-text text-lighten-1">${key}</span>: <span class="grey-text">${value[0]}</span><br>`
            ) :
            `<span class="orange-text text-lighten-1">${key}</span>: <span class="${value[1] > 0 ? 'green-text' : 'red-text'} text-lighten-2">${Math.max(0, value[0] + value[1])}</span> <br>`;
    }

    public keyValueRequired(key: string, data: any, has: [number, number]): string {
        const total = has[0] + has[1];
        const value = Number(data[key]);
        key = this.capitalize(key);
        if (!value) return '';
        return total >= value ?
            `<span class="orange-text text-lighten-1">${key}</span>: ${value}<br>` :
            `<span class="orange-text text-lighten-1">${key}</span>: <span class="red-text">${value}</span> <br>`;
    }

    protected keyValueColor(key: string, colorClass: string, value: number | string | boolean | undefined): string {
        key = this.capitalize(key);
        return `<span class="orange-text text-lighten-1">${key}</span>:
        <span class="${colorClass} lighten-1">${value}</span><br>`;
    }

    protected emptyOrAllFieldsZeros(ignoreHeaders: string[], header: string, data: any): boolean {
        return !data || Object.keys(data).every(key =>
            ((!data[key] || data[key].length === 0) && !this.isZeroValueKey(header, key)) || this.ignoreKey(ignoreHeaders, header, key));
    }

    protected isZeroValueKey(header: string, key: string): boolean {
        switch (key) {
            case 'x':
            case 'y':
                return true;
        }
        return false;
    }

    protected ignoreKey(ignoreHeaders: string[], header: string, key?: string): boolean {
        if (ignoreHeaders.includes(header)) return true;
        switch (key) {
            case 'name':
            case 'code':
            case 'uid':
            case 'unitUid':
            case 'wearout':
            case 'durability':
            case 'type':
            case 'slot':
            case 'description':
            case 'slotsNumber':
            case 'quantity':
            case 'equipped':
            case 'canBeThrownAway':
            case 'ammunitionKind':
            case 'kind':
            case 'canBeSold':
            case 'hint':
            case 'deviation':
            case 'upgradesNumber':
                return true;
        }
        return false;
    }

    public capitalize(value: string): string {
        return value.replace(/([a-z])([A-Z])/g, `$1 $2`).replace(/^./, char => char.toUpperCase());
    }
}
