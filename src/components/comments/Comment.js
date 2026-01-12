import CommentForm from "./CommentForm";
import Moment from "react-moment";
import ReactHtmlParser from 'react-html-parser';
import userIcon from '../../assets/images/user-icon.png';

const Comment = ({
    comment,
    replies,
    activeComment,
    setActiveComment,
    backendComments,
    setBackendComments,
    updateComment,
    deleteComment,
    parentGuid = null,
    currentUserMail,
    taskGuid
}) => {
    const isEditing =
        activeComment &&
        activeComment.guid === comment.guid &&
        activeComment.type === "editing";
    const isReplying =
        activeComment &&
        activeComment.guid === comment.guid &&
        activeComment.type === "replying";
    const canDelete = currentUserMail?.toLowerCase() === comment?.updatedByUser?.email?.toLowerCase();
    const canReply = Boolean(currentUserMail);
    const canEdit = currentUserMail === comment?.updatedByUser?.email;
    const replyGuid = parentGuid ? parentGuid : comment.guid;
    const createdAt = comment.updatedAt && <Moment format="D MMM YYYY H:mm:ss">{comment.updatedAt}</Moment>;

    return (
        <div className="comment">
            <div className="comment-image-container">
                <img src={userIcon} alt="" />
            </div>
            <div className="comment-right-part">
                <div className="comment-content">
                    <div className="comment-author">
                        {comment?.updatedByUser?.email === currentUserMail ? 'You'
                            : comment?.updatedByUser?.name
                        }
                    </div>
                    <div>{createdAt}</div>
                </div>
                {!isEditing && <div className="comment-text">{ReactHtmlParser(comment.message)}</div>}
                {isEditing && (
                    <CommentForm
                        submitLabel="Update"
                        hasCancelButton
                        initialText={comment.message}
                        isEdit={true}
                        handleSubmit={(text) => updateComment(text, comment.guid)}
                        handleCancel={() => { setActiveComment(null); }}
                    />
                )}
                <div className="comment-actions">
                    {canReply && (
                        <div
                            className="comment-action"
                            onClick={() => setActiveComment({ guid: comment.guid, type: "replying" })}
                        >
                            Reply
                        </div>
                    )}
                    {canEdit && (
                        <div
                            className="comment-action"
                            onClick={() => setActiveComment({ guid: comment.guid, type: "editing" })}
                        >
                            Edit
                        </div>
                    )}
                    {canDelete && (
                        <div
                            className="comment-action"
                            onClick={() => deleteComment(comment.guid)}
                        >
                            Delete
                        </div>
                    )}
                </div>
                {isReplying && (
                    <CommentForm
                        submitLabel="Reply"
                        hasCancelButton
                        initialText=""
                        handleCancel={() => { setActiveComment(null); }}
                        taskGuid={taskGuid}
                        replyGuid={replyGuid}
                        backendComments={backendComments}
                        setBackendComments={setBackendComments}
                        setActiveComment={setActiveComment}
                    />
                )}
                {replies.length > 0 && (
                    <div className="replies">
                        {replies.map((reply) => (
                            <Comment
                                key={reply.guid}
                                comment={reply}
                                replies={[]}
                                activeComment={activeComment}
                                setActiveComment={setActiveComment}
                                backendComments={backendComments}
                                setBackendComments={setBackendComments}
                                updateComment={updateComment}
                                deleteComment={deleteComment}
                                parentGuid={reply.parentGuid}
                                currentUserMail={currentUserMail}
                                taskGuid={taskGuid}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Comment;