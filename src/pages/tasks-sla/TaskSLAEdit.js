import { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { get, put } from "../../utils/httpHelper";
import getRoles from "../../assets/data/roles/roles.json";
import Loader from '../../assets/images/infinity.gif';
import useAuth from '../../hooks/useAuth';

const TaskSLAUpdate = ({
    show,
    setShow,
    sla,
    slas,
    setSlas
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [roles, setRoles] = useState([]);
    const [taskName, setTaskName] = useState(sla.taskName);
    const [notes, setNotes] = useState(sla.taskDescription);
    const [dueDateDays, setDueDateDays] = useState(sla.dueDateDays);
    const [dueDateApproaches, setDueDateApproaches] = useState(sla.dueDateApproaches);
    const [deadlineDays, setDeadlineDays] = useState(sla.deadlineDays);
    const [deadlineApproaches, setDeadlineApproaches] = useState(sla.deadlineApproaches);
    const [parentSlaAdminGuid, setParentSlaAdminGuid] = useState(sla?.parentSlaAdmin?.guid);
    const [taskOwnerRoleGuid, setTaskOwnerRoleGuid] = useState(sla?.taskOwnerRole?.guid);
    const [loader, setLoader] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        (async () => {
            setLoader(true);
            // const res = await get("/api/Role/GetAll");
            setRoles(getRoles.data);
            setLoader(false);
        })();
    }, []);

    const update = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await put(`/api/SlaAdmin/${sla.guid}/Update`,
                {
                    guid: sla.guid,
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
                setAlertMessage("SLA Task Admin Updated Successfully");
                setAlert(true);
                const SlaTasksRes = await get('/api/SlaAdmin/GetAll');
                setSlas(SlaTasksRes?.data);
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
                Update Task SLA : {sla?.taskName}
            </Modal.Header>

            <Modal.Body>
                {loader ? <img src={Loader} className="center" alt="Loading..." />
                    :
                    <form
                        id="create"
                        className='row'
                        onSubmit={update}
                    >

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
                                    onChange={e => setParentSlaAdminGuid(e.target.value)}>
                                    <option value="">Select</option>
                                    {slas.sort((a, b) => (a.taskName > b.taskName) ? 1 : -1)
                                        .map(task => (
                                            task.guid !== sla.guid && <option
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
                                    onChange={e => setTaskOwnerRoleGuid(e.target.value)}>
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
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                                <span className='font-italic text-danger small'>{errors?.TaskDescription}</span>
                            </div>

                        </div>

                        <div className='col-12'>
                            <button
                                type="submit"
                                className="btn btn-success btn-block btn-flat mt-n1 w-75 center rounded"
                                disabled={loading}
                            >
                                {loading && <i className="fas fa-spinner fa-spin"></i>}
                                {loading && <span> Updating</span>}
                                {!loading && <span> Update</span>}
                            </button>
                        </div>

                    </form>
                }
            </Modal.Body>
        </Modal>
    )
}

export default TaskSLAUpdate;