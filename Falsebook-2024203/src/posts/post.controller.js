import Post from './post.model.js'
import { User } from '../../src/users/user.model.js'
import Comment from '../comments/comment.model.js'

// Crear Post
export const createPost = async (req, res) => {
    try {
        const { title, category, content } = req.body;

        console.log("USER ID DESDE TOKEN:", req.userId); 

        const post = new Post({
            title,
            category,
            content,
            author: req.userId  
        });

        await post.save();

        res.status(201).json(post);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error creando publicación",
            error
        });
    }
};

// Ver todos los posts
export const getPosts = async (req, res) => {
    try {
        const posts = await Post.find()

        const formattedPosts = await Promise.all(
            posts.map(async (post) => {

                const user = await User.findByPk(post.author)

                return {
                    id: post._id,
                    title: post.title,
                    category: post.category,
                    content: post.content,
                    author: user ? user.Username : "Usuario eliminado",
                    totalLikes: post.likes.length,
                    totalComments: post.commentsCount,
                    likedByMe: post.likes.includes(req.userId),
                    createdAt: post.createdAt
                }
            })
        )

        res.json({
            total: formattedPosts.length,
            posts: formattedPosts
        })

    } catch (error) {
        res.status(500).json({ message: 'Error getting posts', error })
    }
}

// Editar Post (solo dueño)
export const updatePost = async (req, res) => {
    try {
        const { id } = req.params;

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({ message: "Publicacion no encontrada" });
        }

        // 🔥 ESTA ES LA LÍNEA CORRECTA
        if (post.author !== req.userId) {
            return res.status(403).json({ message: "No autorizado para editar este post" });
        }

        const updatedPost = await Post.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        );

        res.json(updatedPost);

    } catch (error) {
        res.status(500).json({
            message: "Error al actualizar publicación",
            error
        });
    }
};

export const likePost = async (req, res) => {
    try {
        const { id } = req.params
        const userId = req.userId

        const post = await Post.findById(id)

        if (!post)
            return res.status(404).json({ message: 'Post not found' })

        const alreadyLiked = post.likes.includes(userId)

        if (alreadyLiked) {
            post.likes = post.likes.filter(like => like !== userId)
        } else {
            post.likes.push(userId)
        }

        await post.save()

        res.json({
            liked: !alreadyLiked,
            totalLikes: post.likes.length
        })

    } catch (error) {
        res.status(500).json({ message: 'Error toggling like', error })
    }
}

// Eliminar Post (solo dueño)
export const deletePost = async (req, res) => {
    try {
        const { id } = req.params;

        const post = await Post.findById(id);

        if (!post) {
            return res.status(404).json({
                message: "Publicacion no encontrada, verifique el id ingresado"
            });
        }

        // 🔥 ESTA ES LA VALIDACIÓN CORRECTA
        if (post.author !== req.userId) {
            return res.status(403).json({
                message: "Not estas autorizado para eliminar este post solo el autor del post puede hacer esto"
            });
        }

        await Post.findByIdAndDelete(id);

        res.json({
            message: "La publicacion se elimino correctamente"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error eliminando publicación",
            error
        });
    }
};

export const getPostComments = async (req, res) => {
    try {
        const { id } = req.params

        // Verificar que el post exista
        const post = await Post.findById(id)

        if (!post) {
            return res.status(404).json({
                message: "Publicación no encontrada"
            })
        }

        // Buscar comentarios del post
        const comments = await Comment.find({ post: id })

        // Formatear respuesta con username
        const formatted = await Promise.all(
            comments.map(async (comment) => {

                const user = await User.findByPk(comment.author)

                return {
                    id: comment._id,
                    content: comment.content,
                    author: user ? user.Username : "Usuario eliminado",
                    totalLikes: comment.likes.length,
                    likedByMe: comment.likes.includes(req.userId),
                    createdAt: comment.createdAt
                }
            })
        )

        res.json({
            postId: id,
            totalComments: formatted.length,
            comments: formatted
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: "Error obteniendo comentarios",
            error: error.message
        })
    }
}