export class ErrorLevel {
    readonly name: string;
    readonly level: number;

    constructor(name: string, level: number) {
        this.name = name;
        this.level = level;
    }
}