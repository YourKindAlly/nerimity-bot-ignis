export class Profile {
    name: string;
    exp: number;
    active: boolean;

    constructor(name: string, exp: number, active: boolean) {
        this.name = name;
        this.exp = exp;
        this.active = active;
    }
}