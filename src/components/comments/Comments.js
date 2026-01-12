import { useState, useEffect } from "react";
import CommentForm from "./CommentForm";
import Comment from "./Comment";
import {
    // getComments as getCommentsApi,
    updateComment as updateCommentApi,
    deleteComment as deleteCommentApi
} from "../../utils/commentsAPIHelper";
import './Comments.css';
import useAuth from "../../hooks/useAuth";
import getComments from "../../assets/data/task/comments.json";

const Comments = ({ taskGuid }) => {
    const { graphData } = useAuth();
    const [backendComments, setBackendComments] = useState([]);
    const [rootComments, setRootComments] = useState([]);
    const [activeComment, setActiveComment] = useState(null);

    useEffect(() => {
        // getCommentsApi(taskGuid)
        //     .then((data) => {
        //         setBackendComments(data);
        //     });
        setBackendComments(getComments.data);
    }, [taskGuid]);

    useEffect(() => {
        setRootComments(backendComments?.filter(
            (backendComment) => backendComment?.parentGuid === null
        ));
    }, [backendComments]);

    const getReplies = (guid) => backendComments
        .filter((backendComment) => backendComment?.parentGuid === guid)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const updateComment = (text, commentGuid) => {
        updateCommentApi(text, commentGuid)
            .then((success) => {
                if (success) {
                    backendComments.find(comment => comment.guid === commentGuid).message = text;
                    setActiveComment(null);
                }
            });
    };

    const deleteComment = (commentGuid) => {
        if (window.confirm("Are you sure you want to remove comment?")) {
            deleteCommentApi(commentGuid)
                .then((success) => {
                    if (success) {
                        const updatedBackendComments = backendComments.filter(
                            (backendComment) => backendComment.guid !== commentGuid
                        );
                        setBackendComments(updatedBackendComments);
                    }
                });
        }
    };

    return (
        <div className="comments">
            <CommentForm
                submitLabel="Write"
                initialText=""
                taskGuid={taskGuid}
                backendComments={backendComments}
                setBackendComments={setBackendComments}
                setActiveComment={setActiveComment}
            />
            <div className="comments-container">
                {rootComments?.map((rootComment) => (
                    <Comment
                        key={rootComment.guid}
                        comment={rootComment}
                        replies={getReplies(rootComment.guid)}
                        activeComment={activeComment}
                        setActiveComment={setActiveComment}
                        backendComments={backendComments}
                        setBackendComments={setBackendComments}
                        updateComment={updateComment}
                        deleteComment={deleteComment}
                        currentUserMail={graphData.mail}
                        taskGuid={taskGuid}
                    />
                ))}
            </div>
        </div>
    );
};

export default Comments;