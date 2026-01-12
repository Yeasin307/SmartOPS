import { get, post, put, del } from "../utils/httpHelper";

const getComments = async (taskGuid) => {
    try {
        const res = await get(`/api/Task/Message/${taskGuid}/Get`);
        return res?.data;
    } catch (error) {
        console.log(error?.message);
    }
};

const createComment = async (text, taskGuid, parentGuid = null) => {
    let newComment = text;
    newComment = newComment.split('@[').join("<b><u><i>");
    newComment = newComment.replace(/(?<=\]\().+?(?=\))/g, "");
    newComment = newComment.split(']()').join("</b></u></i>");

    if (newComment !== '') {
        let value = newComment.trim();
        try {
            const res = await post("/api/Task/Message/Post",
                {
                    taskGuid,
                    message: value,
                    parentGuid,
                    mentions: null
                });
            return res?.data;
        } catch (error) {
            console.log(error?.message);
        }
    }
};

const updateComment = async (text, commentGuid) => {
    let newComment = text;
    newComment = newComment.split('@[').join("<b><u><i>");
    newComment = newComment.replace(/(?<=\]\().+?(?=\))/g, "");
    newComment = newComment.split(']()').join("</b></u></i>");

    if (newComment !== '') {
        let value = newComment.trim();
        try {
            const res = await put(`/api/Task/Message/${commentGuid}/Update`,
                {
                    guid: commentGuid,
                    message: value,
                    mentions: null
                });
            return res?.success;
        } catch (error) {
            console.log(error?.message);
        }
    }
};

const deleteComment = async (commentGuid) => {
    try {
        const res = await del(`/api/Task/Message/${commentGuid}/Delete`);
        return res?.success;
    } catch (error) {
        console.log(error?.message);
    }
};

export {
    getComments,
    createComment,
    updateComment,
    deleteComment
};