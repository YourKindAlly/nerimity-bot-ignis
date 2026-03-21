export class DefaultEmbed {
    title: string | null;
    descriptions: Description[];
    titleGroup: TextEmbedGroup | null = null;
    descriptionGroups: EmbedGroup[] = [];
    bodyClr: string = '#00000066';
    bodyBorderClr: string = '#00000066';
    textClr: string = '#B3C8CF';

    constructor(title: string | null, descriptions: Description[]) {
        this.title = title;
        this.descriptions = descriptions;

        this.setTitleGroup();
        this.setDescriptionGroups();
    }

    getBody(this: DefaultEmbed) {
        const grid = new EmbedGroup([new EmbedStyle('display', 'grid')]);

        if (this.titleGroup) {
            grid.appendChild(
                new EmbedGroup(
                    [],
                    [this.titleGroup]
                )
            );
        }

        if (this.descriptionGroups.length !== 0) {
            for (const group of this.descriptionGroups) {
                grid.appendChild(group);
            }
        }

        return new EmbedGroup(
            [
                new EmbedStyle('background', this.bodyClr, true),
                new EmbedStyle('border', 'solid'),
                new EmbedStyle('border-radius', '10px'),
                new EmbedStyle('border-color', this.bodyBorderClr, true),
                new EmbedStyle('padding', '8px'),
                new EmbedStyle('min-width', '200px')
            ],
            [
                grid
            ]
        );
    }

    setTitleGroup(this: DefaultEmbed) {
        if (!this.title) return;
        this.titleGroup = new TextEmbedGroup(
            this.title,
            [
                new EmbedStyle('color', this.textClr, true),
                new EmbedStyle('padding', '0px 6px')
            ],
            'h3'
        );
    }

    setDescriptionGroups(this: DefaultEmbed) {
        const line = new EmbedGroup(
            [
                new EmbedStyle('border-radius', '6px'),
                new EmbedStyle('background', this.bodyBorderClr, true),
                new EmbedStyle('height', '2px'),
                new EmbedStyle('padding', '0px 6px')
            ]
        );

        for (const description of this.descriptions) {
            let titleGroup: TextEmbedGroup | null = null;
            if (description.subtitle) {
                titleGroup = new TextEmbedGroup(
                    description.subtitle,
                    [
                        new EmbedStyle('padding', '0px 6px')
                    ],
                    'h4'
                );
            }

            const groups: EmbedGroup[] = [];
            if (titleGroup) groups.push(titleGroup);

            for (const text of description.texts) {
                const group = new TextEmbedGroup(text, [
                    new EmbedStyle('color', this.textClr, true),
                    new EmbedStyle('padding', '0px 2px')
                ]);

                groups.push(group);
            }

            const border = new EmbedGroup(
                [
                    new EmbedStyle('color', this.textClr, true),
                    new EmbedStyle('padding', '0px 2px')
                ],
                groups
            );

            this.descriptionGroups.push(line);
            this.descriptionGroups.push(border);
        }
    }

    build(this: DefaultEmbed) {
        return this.getBody().getHTML();
    }
}

class EmbedGroup {
    styles: EmbedStyle[] = [];
    children: EmbedGroup[] = [];

    constructor(styles?: EmbedStyle[], children?: EmbedGroup[]) {
        if (children) this.children = children;
        if (styles) this.styles = styles;
    }

    appendStyle(this: EmbedGroup, style: EmbedStyle) {
        this.styles.push(style);
    }

    appendChild(this: EmbedGroup, child: EmbedGroup) {
        this.children.push(child);
    }

    getHTML(this: EmbedGroup): string {
        return `<div style="${this.styles.map(style => style.getHTML()).join('')}">${this.children.map(child => child.getHTML()).join('')}</div>`;
    }
}

class TextEmbedGroup extends EmbedGroup {
    tag: string = 'p';
    text: string;

    constructor(text: string, styles?: EmbedStyle[], tag?: string) {
        super(styles ? styles : undefined);
        this.text = text;
        if (tag) this.tag = tag;
    }

    override getHTML(this: TextEmbedGroup): string {
        return `<${this.tag} style="${this.styles.map(style => style.getHTML()).join('')}">${this.text}</${this.tag}>`;
    }
}

class EmbedStyle {
    style: string;
    value: string | number;

    constructor(styleName: string, value: string | number, isHexCode?: boolean) {
        this.style = styleName;
        this.value = value;

        if (!isHexCode || typeof value === 'number') return;
        if (!value.match(/^#(([0-9a-fA-F]{2}){4}|([0-9a-fA-F]{2}){3}|([0-9a-fA-F]){3})$/)) throw new InvalidRegexMatchError('The value did not pass the regexp.');
    }

    getHTML(this: EmbedStyle) {
        return `${this.style}:${this.value};`;
    }
}

export class Description {
    subtitle: string | null = null;
    texts: string[] = [];

    constructor(subtitle?: string | null, texts?: string[]) {
        if (subtitle) this.subtitle = subtitle;
        if (texts) this.texts = texts;
    }

    setSubtitle(this: Description, subtitle: string) {
        this.subtitle = subtitle;
    }

    setTexts(this: Description, texts: string[]) {
        this.texts = texts;
    }

    appendText(this: Description, text: string) {
        this.texts.push(text);
    }
}

class InvalidRegexMatchError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'IndexRegexMatchError';
        Object.setPrototypeOf(this, InvalidRegexMatchError.prototype);
    }
}