import init, {
    InitInput,
    ParserConfig,
    Renderer,
} from "@silentvoid13/rusty_engine";

// TODO: find a cleaner way to embed wasm
// @ts-expect-error
import { default as wasmbin } from "../../../node_modules/@silentvoid13/rusty_engine/rusty_engine_bg.wasm";

export class Parser {
    private renderer!: Renderer;
    private initPromise: Promise<void> | null = null;

    init(): Promise<void> {
        if (!this.initPromise) {
            this.initPromise = (async () => {
                await init(wasmbin as InitInput);
                const config = new ParserConfig(
                    "<%",
                    "%>",
                    "\0",
                    "*",
                    "-",
                    "_",
                    "tR",
                );
                this.renderer = new Renderer(config);
            })().catch((err) => {
                this.initPromise = null;
                throw err;
            });
        }
        return this.initPromise;
    }

    async parse_commands(
        content: string,
        context: Record<string, unknown>,
    ): Promise<string> {
        await this.init();
        return this.renderer.render_content(content, context) as string;
    }
}
