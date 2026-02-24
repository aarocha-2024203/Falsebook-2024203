import { Router } from 'express'
import { validateJWT } from '../../middlewares/validate-JWT.js'

import {
    createPost,
    getPosts,
    updatePost,
    deletePost,
    likePost,
    getPostComments
} from './post.controller.js'

const router = Router()

router.post('/', validateJWT, createPost)
router.get('/', validateJWT, getPosts)
router.put('/:id', validateJWT, updatePost)
router.delete('/:id', validateJWT, deletePost)
router.post('/:id/like', validateJWT, likePost)
router.get('/:id/comments', validateJWT, getPostComments)

export default router