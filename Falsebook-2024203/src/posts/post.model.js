import { Schema, model } from 'mongoose'

const postSchema = new Schema({
    title: {
        type: String,
        required: true,
        maxLength: 100
    },
    category: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true,
        maxLength: 500
    },
    author: {
        type: String,   // IMPORTANTE: String porque viene de PostgreSQL
        required: true
    },
    likes: [{
        type: String    // Guardamos el userId
    }],
    commentsCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true })

export default model('Post', postSchema)