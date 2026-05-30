import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { FAQ } from './faq.schema';
export declare class EditRecord {
    description: string;
    editedAt: Date;
}
export declare class Answer extends Document {
    faq: Types.ObjectId | FAQ;
    description: string;
    author: Types.ObjectId | User;
    upvotes: Types.ObjectId[];
    downvotes: Types.ObjectId[];
    isAccepted: boolean;
    parentId: Types.ObjectId | null;
    editHistory: EditRecord[];
}
export declare const AnswerSchema: import("mongoose").Schema<Answer, import("mongoose").Model<Answer, any, any, any, any, any, Answer>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Answer, Document<unknown, {}, Answer, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string, Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    author?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | User, Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    upvotes?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    downvotes?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    faq?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | FAQ, Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isAccepted?: import("mongoose").SchemaDefinitionProperty<boolean, Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    parentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null, Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    editHistory?: import("mongoose").SchemaDefinitionProperty<EditRecord[], Answer, Document<unknown, {}, Answer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Answer & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Answer>;
