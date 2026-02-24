import { Router } from 'express'
import { validateJWT } from '../../middlewares/validate-JWT.js'
import {
    createComment,
    getCommentsByPost,
    getMyComments,
    updateComment,
    deleteComment,
    likeComment
} from './comment.controller.js'

const router = Router()

router.post('/', validateJWT, createComment)
router.get('/post/:postId', validateJWT, getCommentsByPost)
router.get('/my-comments', validateJWT, getMyComments)
router.put('/:id', validateJWT, updateComment)
router.delete('/:id', validateJWT, deleteComment)
router.post('/:id/like', validateJWT, likeComment)

export default router