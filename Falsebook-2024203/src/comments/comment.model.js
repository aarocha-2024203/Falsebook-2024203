import { Schema, model } from 'mongoose'

const commentSchema = new Schema({
    content: {
        type: String,
        required: true,
        maxLength: 300
    },
    post: {
        type: Schema.Types.ObjectId,
        ref: 'Post',
        required: true
    },
    author: {
        type: String, // ID del usuario de PostgreSQL
        required: true
    },
    likes: [{
        type: String
    }]
}, { timestamps: true })

export default model('Comment', commentSchema)