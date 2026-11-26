// data-tina-field for click-to-edit in the Tina admin: clicking the element opens its field in the sidebar.
// useTina attaches the field paths, so the attribute is only set on data that went through useTina.
import { tinaField } from 'tinacms/dist/tina-field';

export const tf = (obj: any, field?: string, index?: number) => (obj && tinaField(obj, field as any, index)) || undefined;
