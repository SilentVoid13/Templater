import { TemplaterError } from "utils/Error";
import { App, FuzzyMatch, FuzzySuggestModal } from "obsidian";

// The modal works on item positions rather than on the items themselves, so
// that items with the same value (for example several separators) still show
// their own text.
export class SuggesterModal<T> extends FuzzySuggestModal<number> {
    private resolve: (value: T) => void;
    private reject: (reason?: TemplaterError) => void;
    private submitted = false;

    constructor(
        app: App,
        private text_items: string[] | ((item: T) => string),
        private items: T[],
        placeholder: string,
        limit?: number,
        private default_value?: T
    ) {
        super(app);
        this.containerEl.addClass("templater-suggester-modal");
        this.setPlaceholder(placeholder);
        if (limit) {
            this.limit = limit;
        }
    }

    getItems(): number[] {
        return this.items.map((_, index) => index);
    }

    onOpen(): void {
        void super.onOpen();
        if (this.default_value !== undefined) {
            this.inputEl.value = this.getTextForItem(
                this.default_value,
                this.items.indexOf(this.default_value),
            );
            this.inputEl.dispatchEvent(new InputEvent("input"));
        }
    }

    onClose(): void {
        if (!this.submitted) {
            this.reject(new TemplaterError("Cancelled prompt"));
        }
    }

    selectSuggestion(
        value: FuzzyMatch<number>,
        evt: MouseEvent | KeyboardEvent
    ): void {
        this.submitted = true;
        this.close();
        this.onChooseSuggestion(value, evt);
    }

    getItemText(index: number): string {
        return this.getTextForItem(this.items[index], index);
    }

    private getTextForItem(item: T, index: number): string {
        if (this.text_items instanceof Function) {
            return this.text_items(item);
        }
        return this.text_items[index] || "Undefined Text Item";
    }

    onChooseItem(index: number): void {
        this.resolve(this.items[index]);
    }

    async openAndGetValue(
        resolve: (value: T) => void,
        reject: (reason?: TemplaterError) => void
    ): Promise<void> {
        this.resolve = resolve;
        this.reject = reject;
        this.open();
    }
}
