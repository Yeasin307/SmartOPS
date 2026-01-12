import { useState, useMemo } from 'react'
import { createComment as createCommentApi } from "../../utils/commentsAPIHelper";
import QuillForm from './QuillForm';

const CommentForm = ({
    hasCancelButton = false,
    handleCancel,
    initialText,
    taskGuid,
    replyGuid = null,
    backendComments,
    setBackendComments,
    setActiveComment,
    isEdit,
    handleSubmit
}) => {
    const [text, setText] = useState(initialText || "");
    const [submitBtnDisabled, setSubmitBtnDisabled] = useState(false);

    const isTextareaDisabled = useMemo(() => {
        return text.replace(/<\/?[^>]+(>|$)/g, "").trim().length === 0;
    }, [text]);

    const postComment = () => {
        setSubmitBtnDisabled(true);
        isEdit ? handleSubmit(text, taskGuid) :
            createCommentApi(text, taskGuid, replyGuid)
                .then((data) => {
                    setBackendComments([data, ...backendComments]);
                    setActiveComment(null);
                    setText("");
                    setSubmitBtnDisabled(false);
                });
    };

    return (
        <div>
            <QuillForm
                isTextareaDisabled={isTextareaDisabled}
                submitBtnDisabled={submitBtnDisabled}
                postComment={postComment}
                text={text}
                setText={setText}
                hasCancelButton={hasCancelButton}
                handleCancel={handleCancel}
            />
        </div>
    );
};

export default CommentForm;