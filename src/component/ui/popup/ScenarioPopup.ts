import { injectable, singleton } from 'tsyringe';
import { BUTTON_OK, ICON, MESSAGE_LABEL } from '../../../constants/Components';
import { StorageService } from '../../../service/StorageService';
import { component } from '../../decorator/decorator';
import Button from '../button/Button';
import Container from '../container/Container';
import Image from '../image/Image';
import Label from '../label/Label';
import { SCENARIO_POPUPS } from '../../../constants/ScenarioPopups';

@injectable()
@singleton()
export class ScenarioPopup extends Container {
    @component(BUTTON_OK)
    protected readonly buttonOk: Button;
    @component(MESSAGE_LABEL)
    protected readonly messageLabel: Label;
    @component(ICON)
    protected readonly icon: Image;

    protected _shadow?: Container;

    constructor(protected readonly storage: StorageService) {
        super();
    }

    public override show(): void {
        super.show();
        this._shadow?.show();
    }

    public override hide(): void {
        super.hide();
        this._shadow?.hide();
    }

    public set shadow(value: Container) {
        this._shadow = value;
    }

    public showForNextSpot(scenarioId: string, level: number) {
        const configs = SCENARIO_POPUPS[scenarioId]?.[level];
        if (!configs) return;
        const config = configs[Math.floor(Math.random() * configs.length)];
        this.messageLabel.htmlValue = config.message;
        this.icon.src = `./assets/icons/${config.icon}.png`;
        this.show();
    }

    protected initialize(): void {
        this.hide();
        this.buttonOk.onClick = () => {
            this.hide();
        };
    }
}