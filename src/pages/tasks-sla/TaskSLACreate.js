import { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { post } from "../../utils/httpHelper";
import getRoles from "../../assets/data/roles/roles.json";
import useAuth from '../../hooks/useAuth';

const TaskSLACreate = ({
    show,
    setShow,
    slas,
    setSlas
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [roles, setRoles] = useState([]);
    const [taskName, setTaskName] = useState("");
    const [dueDateDays, setDueDateDays] = useState("");
    const [deadlineDays, setDeadlineDays] = useState("");
    const [deadlineApproaches, setDeadlineApproaches] = useState("BEFORE_SIGN_OFF");
    const [dueDateApproaches, setDueDateApproaches] = useState("BEFORE_SIGN_OFF");
    const [parentSlaAdminGuid, setParentSlaAdminGuid] = useState(null);
    const [taskOwnerRoleGuid, setTaskOwnerRoleGuid] = useState(null);
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState([]);

    useEffect(() => {
        (async () => {
            // const res = await get("/api/Role/GetAll");
            setRoles(getRoles.data);
        })();
    }, []);

    const create = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await post('/api/SlaAdmin/Create',
                {
                    taskName,
                    taskDescription: notes,
                    dueDateDays,
                    dueDateApproaches,
                    deadlineDays,
                    deadlineApproaches,
                    parentSlaAdminGuid: parentSlaAdminGuid === "" ? null : parentSlaAdminGuid,
                    taskOwnerRoleGuid
                })
            if (res?.success === true) {
                setLoading(false);
                e.target.reset();
                setShow(false);
                setColor("info");
                setSeverity("success");
                setAlertMessage("SLA Task Admin Created Successfully");
                setAlert(true);
                setSlas([res.data, ...slas]);
            }
            else {
                setColor("error");
                setSeverity("error");
                setAlertMessage(res?.message);
                setAlert(true);
                setLoading(false);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    }

    return (
        <Modal
            show={show}
            className="pt-5 pb-2"
            size="lg"
            backdrop="static"
            style={{ zIndex: '1201' }}
            onHide={() => setShow(false)}
        >

            <Modal.Header closeButton>
                Create New Task SLA
            </Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>
                <form id="create" onSubmit={create} className='row'>

                    <div className='col-md-12 col-lg-6'>
                        <div className="form-group">
                            <label>Task Name</label><code>*</code>
                            <input
                                required
                                type="text"
                                name="name"
                                className="form-control"
                                placeholder="Name of the task"
                                value={taskName}
                                onChange={e => setTaskName(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.TaskName}</span>
                        </div>

                        <div className="form-group">
                            <div className='row'>

                                <div className='col-md-12 col-lg-6'>
                                    <label>Due Date Count</label><code>*</code>
                                    <input
                                        required
                                        type="number"
                                        name="Due date days"
                                        className="form-control"
                                        placeholder="Due days"
                                        value={dueDateDays}
                                        onChange={e => setDueDateDays(e.target.value)}
                                    />
                                    <span className='font-italic text-danger small'>{errors?.DueDateDays}</span>
                                </div>

                                <div className='col-md-12 col-lg-6'>
                                    <label>Due Date Completes</label>
                                    <select
                                        required
                                        className="custom-select"
                                        value={dueDateApproaches}
                                        onChange={e => setDueDateApproaches(e.target.value)}
                                    >
                                        <option value="BEFORE_SIGN_OFF">Before Sign Off</option>
                                        <option value="AFTER_SIGN_OFF">After Sign Off</option>
                                        <option value="BEFORE_EXPIRY">Before Expiry</option>
                                        <option value="AFTER_EXPIRY">After Expiry</option>
                                    </select>
                                    <span className='font-italic text-danger small'>{errors?.DueDateApproaches}</span>
                                </div>

                            </div>
                        </div>

                        <div className="form-group">
                            <div className='row'>

                                <div className='col-md-12 col-lg-6'>
                                    <label>Deadline Count</label><code>*</code>
                                    <input
                                        required
                                        type="number"
                                        name="Dead line days"
                                        className="form-control"
                                        placeholder="Deadline days"
                                        value={deadlineDays}
                                        onChange={e => setDeadlineDays(e.target.value)}
                                    />
                                    <span className='font-italic text-danger small'>{errors?.DeadlineDays}</span>
                                </div>

                                <div className='col-md-12 col-lg-6'>
                                    <label>Deadline Completes</label>
                                    <select
                                        required
                                        className="custom-select"
                                        value={deadlineApproaches}
                                        onChange={e => setDeadlineApproaches(e.target.value)}
                                    >
                                        <option value="BEFORE_SIGN_OFF">Before Sign Off</option>
                                        <option value="AFTER_SIGN_OFF">After Sign Off</option>
                                        <option value="BEFORE_EXPIRY">Before Expiry</option>
                                        <option value="AFTER_EXPIRY">After Expiry</option>
                                    </select>
                                    <span className='font-italic text-danger small'>{errors?.DeadlineApproaches}</span>
                                </div>

                            </div>
                        </div>

                        <div className="form-group">
                            <label>Parent Task</label>
                            <select
                                className="custom-select"
                                value={parentSlaAdminGuid}
                                onChange={e => setParentSlaAdminGuid(e.target.value)}
                            >
                                <option value="">Select</option>
                                {slas.sort((a, b) => (a.taskName > b.taskName) ? 1 : -1)
                                    .map(task => (
                                        <option
                                            key={task.guid}
                                            value={task.guid}
                                        >
                                            {task.taskName}
                                        </option>
                                    ))}
                            </select>
                            <span className='font-italic text-danger small'>{errors?.ParentSlaAdminGuid}</span>
                        </div>

                    </div>

                    <div className='col-md-12 col-lg-6'>

                        <div className="form-group">
                            <label>Task Owner</label><code>*</code>
                            <select
                                required
                                className="custom-select"
                                value={taskOwnerRoleGuid}
                                onChange={e => setTaskOwnerRoleGuid(e.target.value)}
                            >
                                <option value="">Select</option>
                                {roles.map(owner => (
                                    <option
                                        key={owner.guid}
                                        value={owner.guid}
                                    >
                                        {owner.name}
                                    </option>
                                ))}
                            </select>
                            <span className='font-italic text-danger small'>{errors?.TaskOwnerRoleGuid}</span>
                        </div>

                        <div className="form-group clear-fix">
                            <label>Description</label><code>*</code>
                            <textarea
                                required
                                rows='8'
                                className='form-control'
                                placeholder='Task Description'
                                onChange={(e) => setNotes(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.TaskDescription}</span>
                        </div>

                    </div>

                    <div className='col-12'>
                        <button
                            type="submit"
                            className="btn btn-primary btn-block btn-flat mt-n1 w-75 center rounded"
                            disabled={loading}
                        >
                            {loading && <i className="fas fa-spinner fa-spin"></i>}
                            {loading && <span> Creating</span>}
                            {!loading && <span> Create</span>}
                        </button>
                    </div>

                </form>
            </Modal.Body>
        </Modal>
    )
}

export default TaskSLACreate;