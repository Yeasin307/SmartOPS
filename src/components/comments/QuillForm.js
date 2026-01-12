import React, { useEffect, useMemo, useRef } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
// import { get } from "../../utils/httpHelper";
import "../../utils/quillConfig";
import getUsers from "../../assets/data/users/users.json";

const QuillForm = ({
    text,
    setText,
    postComment,
    isTextareaDisabled,
    submitBtnDisabled,
    hasCancelButton,
    handleCancel
}) => {
    const mentionsRef = useRef([]);

    useEffect(() => {
        (async () => {
            // const res = await get("/api/Users/GetAll");
            mentionsRef.current = getUsers.data.map(us => ({
                id: us.guid,
                value: us.name
            }));
        })();
    }, []);

    const modules = useMemo(() => ({
        toolbar: [
            [{ header: [1, 2, 3, 4, 5, 6, false] }],
            [{ list: "ordered" }, { list: "bullet" }],
            ["bold", "italic", "underline"],
            [{ color: [] }, { background: [] }],
            [{ script: "sub" }, { script: "super" }],
            [{ align: [] }],
            ["link", "blockquote", "emoji"],
        ],
        clipboard: { matchVisual: false },
        mention: {
            allowedChars: /^[A-Za-z\sÅÄÖåäö]*$/,
            mentionDenotationChars: ["@"],
            linkTarget: "_blank",
            minChars: 1,
            defaultMenuOrientation: "bottom",
            source: function (searchTerm, renderList) {
                const list = mentionsRef.current;
                if (!searchTerm) return renderList(list, searchTerm);
                renderList(list.filter(u =>
                    u.value.toLowerCase().includes(searchTerm.toLowerCase())
                ), searchTerm);
            },
        },
        "emoji-toolbar": true,
        "emoji-textarea": false,
        "emoji-shortname": true,
    }), []);

    const formats = [
        "header",
        "font",
        "size",
        "bold",
        "italic",
        "underline",
        "strike",
        "blockquote",
        "list",
        "bullet",
        "indent",
        "link",
        "mention",
        "emoji",
        "color",
        "background",
        "script",
        "align"
    ];

    const handleChange = value => {
        setText(value);
    };

    return (
        <div className="custom-toolbar-example">
            <ReactQuill
                value={text}
                onChange={handleChange}
                modules={modules}
                formats={formats}
            />

            <button
                className="comment-form-button"
                disabled={isTextareaDisabled || submitBtnDisabled}
                onClick={postComment}
            >
                <i className="fas fa-paper-plane"></i> POST
            </button>

            {hasCancelButton && (
                <button
                    type="button"
                    className="comment-form-button comment-form-cancel-button"
                    onClick={handleCancel}
                >
                    Cancel
                </button>
            )}
        </div>
    );
};

export default QuillForm;