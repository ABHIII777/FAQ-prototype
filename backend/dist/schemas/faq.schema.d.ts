import { Document, Types } from 'mongoose';
import { User } from './user.schema';
export declare class FAQ extends Document {
    title: string;
    description: string;
    author: Types.ObjectId | User;
    category: string;
    tags: string[];
    difficulty: string;
    subject: string;
    upvotes: Types.ObjectId[];
    downvotes: Types.ObjectId[];
    views: number;
    acceptedAnswer: Types.ObjectId | null;
}
export declare const FAQSchema: import("mongoose").Schema<FAQ, import("mongoose").Model<FAQ, any, any, any, any, any, FAQ>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, FAQ, Document<unknown, {}, FAQ, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    author?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | User, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    category?: import("mongoose").SchemaDefinitionProperty<string, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    tags?: import("mongoose").SchemaDefinitionProperty<string[], FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    difficulty?: import("mongoose").SchemaDefinitionProperty<string, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    subject?: import("mongoose").SchemaDefinitionProperty<string, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    upvotes?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    downvotes?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    views?: import("mongoose").SchemaDefinitionProperty<number, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    acceptedAnswer?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, FAQ, Document<unknown, {}, FAQ, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FAQ & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, FAQ>;
