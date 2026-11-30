import { delay, inject, injectable, singleton } from 'tsyringe';
import { BUTTON_CONFIGURATOR, CHECKBOX_FILTER_AVAILABLE, JOBS_LIST_CONTAINER } from '../../constants/Components';
import { EmploymentStatus, PlayerJob } from '../../domain/domain';
import { RequestType } from '../../dto/requests';
import { JobStatusData, Response } from '../../dto/responces';
import GameStateService from '../../service/GameStateService';
import ServerCommunicatorService, { ServerCommunicatorHandler } from '../../service/ServerCommunicatorService';
import Component from '../Component';
import { component } from '../decorator/decorator';
import Button from '../ui/button/Button';
import UnitConfigurator from '../unitconfigurator/UnitConfigurator';
import Job from './Job';
import { MusicName, SoundService } from '../../service/SoundService';
import { startLoaderAnimation, stopLoaderAnimation, timeout } from '../../utils/utils';
import Checkbox from '../ui/checkbox/Checkbox';

@injectable()
@singleton()
export default class Jobs extends Component implements ServerCommunicatorHandler {
    @component(BUTTON_CONFIGURATOR)
    private readonly configuratorButton: Button;
    @component(CHECKBOX_FILTER_AVAILABLE)
    private readonly checkboxFilterAvailable: Checkbox;
    private jobs: Job[] = [];
    private jobsStatus: JobStatusData;

    constructor(
        private readonly communicator: ServerCommunicatorService,
        @inject(delay(() => UnitConfigurator)) private readonly unitConfigurator: UnitConfigurator,
        private readonly state: GameStateService) {
        super();
    }

    protected initialize(): void {
        this.hide();
        this.configuratorButton.onClick = target => this.goToUnitConfig();
        this.checkboxFilterAvailable.onChange = target => this.update(this.jobsStatus);
        this.communicator.subscribe([RequestType.JOBS_STATUS, RequestType.APPLY_FOR_A_JOB, RequestType.COMPLETE_JOB, RequestType.QUIT_JOB], this);
    }

    protected goToUnitConfig(): void {
        this.hide();
        this.unitConfigurator.show();
    }

    public async show(): Promise<void> {
        startLoaderAnimation();
        this.communicator.sendMessage(RequestType.JOBS_STATUS);
        SoundService.play(MusicName.DRONE_MAIN, { skipIfPlaying: true, loop: true });
        await Promise.all([this.communicator.until(RequestType.JOBS_STATUS), timeout(300)]);
        super.show();
        stopLoaderAnimation();
    }

    handleServerResponse(response: Response): void {
        switch (response.type) {
            case RequestType.JOBS_STATUS:
                this.update(response.data as JobStatusData);
                break;
        }
    }

    protected update(jobsStatus: JobStatusData): void {
        this.jobsStatus = jobsStatus;
        const employment: EmploymentStatus = jobsStatus.employment;
        const filter = this.checkboxFilterAvailable.checked;
        const unit = this.state.userState.unit;
        this.jobs.forEach(job => job.destroy());
        employment.availableJobs = employment.availableJobs.filter(j => j.code !== employment.currentJob?.code);
        this.jobs = [];
        this.configuratorButton.enabled = !employment.isComplete && !employment.isInProgress;
        if (employment.currentJob) {
            this.jobs.push(this.createJob(employment.currentJob, employment));
            this.checkboxFilterAvailable.disable();
        } else {
            this.checkboxFilterAvailable.enable();
        }
        this.jobs = this.jobs.concat(
            employment.availableJobs
                .filter(j => !filter || this.state.checkRequirements(unit, j.requirements))
                .map(jobConfig => this.createJob(jobConfig, employment))
        );
    }

    protected createJob(jobConfig: PlayerJob, employment: EmploymentStatus): Job {
        const job: Job = Job.createJob(this, JOBS_LIST_CONTAINER)!;
        const unit = this.state.userState.unit;
        job.update(jobConfig, employment);
        job.enabled = !employment.isComplete &&
            !employment.isInProgress &&
            this.state.checkRequirements(unit, jobConfig.requirements);
        return job;
    }

    handleConnectionLost(): void {
        this.hide();
    }
}
