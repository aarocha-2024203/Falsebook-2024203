import Comment from './comment.model.js'
import Post from '../posts/post.model.js'

/* ==========================
   CREAR COMENTARIO
========================== */
export const createComment = async (req, res) => {
    try {
        const { content, postId } = req.body

        const postExists = await Post.findById(postId)
        if (!postExists)
            return res.status(404).json({ message: 'Post not found' })

        const comment = new Comment({
            content,
            post: postId,
            author: req.userId
        })

        await comment.save()

        // 🔥 AUMENTAR CONTADOR
        postExists.commentsCount += 1
        await postExists.save()

        res.status(201).json(comment)

    } catch (error) {
        res.status(500).json({ message: 'Error creating comment', error })
    }
}


/* ==========================
   VER COMENTARIOS POR POST
========================== */
export const getCommentsByPost = async (req, res) => {
    try {
        const { postId } = req.params

        const comments = await Comment.find({ post: postId })

        const formatted = comments.map(comment => ({
            id: comment._id,
            content: comment.content,
            author: comment.author,
            totalLikes: comment.likes.length, // 🔥 SOLO EL NÚMERO
            likedByMe: comment.likes.includes(req.userId),
            createdAt: comment.createdAt
        }))

        res.json({
            total: formatted.length,
            comments: formatted
        })

    } catch (error) {
        res.status(500).json({ message: 'Error getting comments', error })
    }
}


/* ==========================
   VER MIS COMENTARIOS
========================== */
export const getMyComments = async (req, res) => {
    try {
        const comments = await Comment.find({ author: req.userId })

        const formatted = comments.map(comment => ({
            id: comment._id,
            content: comment.content,
            post: comment.post,
            totalLikes: comment.likes.length,
            likedByMe: comment.likes.includes(req.userId),
            createdAt: comment.createdAt
        }))

        res.json({
            total: formatted.length,
            comments: formatted
        })

    } catch (error) {
        res.status(500).json({ message: 'Error getting my comments', error })
    }
}


/* ==========================
   EDITAR COMENTARIO
========================== */
export const updateComment = async (req, res) => {
    try {
        const { id } = req.params

        const comment = await Comment.findById(id)

        if (!comment)
            return res.status(404).json({ message: 'Comment not found' })

        if (comment.author !== req.userId)
            return res.status(403).json({ message: 'Not authorized' })

        comment.content = req.body.content ?? comment.content

        await comment.save()

        res.json(comment)

    } catch (error) {
        res.status(500).json({ message: 'Error updating comment', error })
    }
}


/* ==========================
   ELIMINAR COMENTARIO
========================== */
export const deleteComment = async (req, res) => {
    try {
        const { id } = req.params

        const comment = await Comment.findById(id)

        if (!comment)
            return res.status(404).json({ message: 'Comment not found' })

        if (comment.author !== req.userId)
            return res.status(403).json({ message: 'Not authorized' })

        // 🔥 RESTAR CONTADOR
        const post = await Post.findById(comment.post)
        if (post && post.commentsCount > 0) {
            post.commentsCount -= 1
            await post.save()
        }

        await Comment.findByIdAndDelete(id)

        res.json({ message: 'Comentario eliminado exitosamente' })

    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar comentario', error })
    }
}


/* ==========================
   LIKE TOGGLE
========================== */
export const likeComment = async (req, res) => {
    try {
        const { id } = req.params
        const userId = String(req.userId) // 🔥 FORZAR STRING

        const comment = await Comment.findById(id)

        if (!comment)
            return res.status(404).json({ message: 'Comentario no encontrado' })

        const alreadyLiked = comment.likes.some(
            like => String(like) === userId
        )

        if (alreadyLiked) {
            comment.likes = comment.likes.filter(
                like => String(like) !== userId
            )
        } else {
            comment.likes.push(userId)
        }

        await comment.save()

        res.json({
            liked: !alreadyLiked,
            totalLikes: comment.likes.length
        })

    } catch (error) {
        res.status(500).json({ message: 'Error toggling like', error })
    }
}