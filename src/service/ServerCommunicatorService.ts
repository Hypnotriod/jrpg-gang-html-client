import { injectable, singleton } from 'tsyringe';
import AppConfig from '../application/AppConfig';
import { Request, RequestData, RequestType } from '../dto/requests';
import { Response, ResponseStatus } from '../dto/responses';

export interface ServerCommunicatorHandler {
    handleServerResponse(response: Response): void;
    handleConnectionLost(): void;
}

@singleton()
@injectable()
export default class ServerCommunicatorService {
    private readonly PING_SAMPLES_NUM: number = 8;
    private readonly subscribers: Map<RequestType, ServerCommunicatorHandler[]> = new Map();
    private readonly oneShotSubscribers: Map<RequestType, ((response: Response) => void)[]> = new Map();
    private readonly requestsQueue: Request[] = [];
    private pendingRequestId: string | undefined;
    private pendingRequestTimeStamp: number = 0;
    private pingSamples: number[];
    private ws: WebSocket | null;

    public get ping(): number {
        const samples: number[] = [...this.pingSamples].sort();
        const quarterLength: number = Math.floor(samples.length / 4);
        const halfLength: number = Math.floor(samples.length / 2);

        let result: number = 0;
        for (let n = quarterLength; n < halfLength + quarterLength; n++) {
            result += samples[n];
        }
        return Math.round(result / halfLength);
    }

    constructor(private readonly appConfig: AppConfig) {
        this.pingSamples = Array.from(Array(this.PING_SAMPLES_NUM).keys()).map(_ => 0);
    }

    public subscribe(requestTypes: RequestType[], handler: ServerCommunicatorHandler): void {
        this.unsubscribe(handler);
        requestTypes.forEach(requestType => {
            if (!this.subscribers.get(requestType)) {
                this.subscribers.set(requestType, new Array<ServerCommunicatorHandler>());
            }
            this.subscribers.get(requestType)!.push(handler);
        });
    }

    public unsubscribe(handler: ServerCommunicatorHandler): void {
        this.subscribers.forEach(handlers => {
            const index: number = handlers.indexOf(handler);
            index !== -1 && handlers.splice(index, 1);
        });
    }

    public async sendConfigurationMessage(type: RequestType, data?: RequestData): Promise<Response> {
        const id: string = this.generateRequestId();
        const request: Request = { type, id, data };
        try {
            const response = await fetch(this.appConfig.configurationUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            });
            return await response.json() as Response;
        } catch (e) {
            return { status: ResponseStatus.ERROR } as Response;
        }
    }

    public joinWithToken(token: string): void {
        this.connectToWs(`?token=${token}`);
    }

    public joinWithSessionId(sessionId: string): void {
        this.connectToWs(`?sessionId=${sessionId}`);
    }

    public sendMessage(type: RequestType, data?: RequestData): string {
        const id: string = this.generateRequestId();
        const request: Request = { type, id, data };
        this.requestsQueue.push(request);
        this.nextRequest();
        return id;
    }

    public isOpen(): boolean {
        return !!this.ws && this.ws.readyState === WebSocket.OPEN;
    }

    public close(): void {
        this.ws?.close(1000);
    }

    public until(requestType: RequestType): Promise<Response> {
        return new Promise<Response>(resolve => {
            if (!this.oneShotSubscribers.get(requestType)) {
                this.oneShotSubscribers.set(requestType, []);
            }
            this.oneShotSubscribers.get(requestType)!.push((response) => resolve(response));
        });
    }

    private connectToWs(suffix: string): void {
        this.ws = new WebSocket(this.appConfig.gameServerWsUrl + suffix);
        this.ws.onopen = (event: Event) => this.onOpen(event);
        this.ws.onclose = (event: Event) => this.onClose(event);
        this.ws.onmessage = (event: MessageEvent<string>) => this.onMessage(event);
        this.ws.onerror = (event: Event) => this.onError(event as ErrorEvent);
    }

    private onMessage(event: MessageEvent<string>): void {
        const response: Response = JSON.parse(event.data) as Response;
        if (response.id && response.id === this.pendingRequestId) {
            this.pendingRequestId = undefined;
            this.pingSamples.push(Date.now() - this.pendingRequestTimeStamp);
            this.pingSamples.length > this.PING_SAMPLES_NUM && this.pingSamples.shift();
            this.nextRequest();
        }
        this.notify(response);
    }

    private nextRequest(): void {
        if (!this.ws || !this.requestsQueue.length || this.pendingRequestId || this.ws.readyState !== this.ws.OPEN) {
            return;
        }
        const request: Request = this.requestsQueue.shift()!;
        this.pendingRequestId = request.id;
        this.pendingRequestTimeStamp = Date.now();
        this.ws.send(JSON.stringify(request));
    }

    private notify(response: Response): void {
        const handlers: ServerCommunicatorHandler[] | undefined = this.subscribers.get(response.type);
        const oneShotCallbacks: ((response: Response) => void)[] | undefined = this.oneShotSubscribers.get(response.type);
        if (handlers) {
            handlers.forEach(handler => handler.handleServerResponse(response));
        }
        if (oneShotCallbacks) {
            oneShotCallbacks.forEach(callback => callback(response));
            this.oneShotSubscribers.delete(response.type)
        }
    }

    private onError(event: ErrorEvent): void {
        console.log('Error:', event.error);
    }

    private onOpen(event: Event): void {
        this.nextRequest();
    }

    private onClose(event: Event): void {
        this.onConnectionLost();
        this.ws = null;
    }

    private onConnectionLost(): void {
        [...this.subscribers.values()]
            .flatMap(handlers => handlers)
            .forEach(handler => handler.handleConnectionLost());
    }

    private genRandHex(size: number): string {
        return [...Array(size)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
    }

    private generateRequestId(): string {
        return this.genRandHex(16);
    }
}
