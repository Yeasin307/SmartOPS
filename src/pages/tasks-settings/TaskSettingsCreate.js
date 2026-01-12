import { useState, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import Multiselect from 'multiselect-react-dropdown';
import { post } from "../../utils/httpHelper";
import getProjectTypes from "../../assets/data/project/project-types.json";
import getRoles from "../../assets/data/roles/roles.json";
import useAuth from '../../hooks/useAuth';

const TaskSettingsCreate = ({
    show,
    setShow,
    tasks,
    setTasks
}) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [roles, setRoles] = useState([]);
    const [types, setTypes] = useState([]);
    const [taskName, setTaskName] = useState("");
    const [projectTypes, setProjectTypes] = useState([]);
    const [dueDateDays, setDueDateDays] = useState("");
    const [deadlineDays, setDeadlineDays] = useState("");
    const [estimatedEffortHrs, setEstimatedEffortHrs] = useState("");
    const [deadlineApproaches, setDeadlineApproaches] = useState("AFTER_TODAY");
    const [dueDateApproaches, setDueDateApproaches] = useState("AFTER_TODAY");
    const [parentTaskAdminGuid, setParentTaskAdminGuid] = useState("");
    const [taskOwnerGroup, setTaskOwnerGroup] = useState("");
    const [notes, setNotes] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        (async () => {
            // const projectTypesRes = await get("/api/ProjectType/GetAll");
            // const rolesRes = await get("/api/Role/GetAll");
            setTypes(getProjectTypes.data);
            setRoles(getRoles.data);
        })();
    }, []);

    const create = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await post('/api/TaskAdmin/Create',
                {
                    taskName,
                    taskDescription: notes,
                    dueDateDays,
                    dueDateApproaches,
                    deadlineDays,
                    deadlineApproaches,
                    estimatedEffortHrs,
                    parentTaskAdminGuid: parentTaskAdminGuid ? parentTaskAdminGuid : null,
                    projectTypeGuids: projectTypes.map(type => type.id),
                    taskOwnerRoleGuid: taskOwnerGroup,
                    skipCalculation: isChecked
                })
            if (res?.success === true) {
                setLoading(false);
                e.target.reset();
                setShow(false);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Task Created Successfully");
                setAlert(true);
                setTasks([res.data, ...tasks]);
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

    const typeOptions = [];
    types.forEach(type => {
        const obj = {};
        obj["id"] = type.guid;
        obj["name"] = type.type;
        typeOptions.push(obj);
    })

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
                Create New Task Admin
            </Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>
                <form id="create" onSubmit={create} className='row'>

                    <div className='col-md-12 col-lg-6'>
                        <div className="form-group">
                            <label>Task Name</label><code>*</code>
                            <input
                                required
                                type="text"
                                name="Name"
                                className="form-control"
                                placeholder="Name of the task"
                                value={taskName}
                                onChange={e => setTaskName(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.TaskName}</span>
                        </div>

                        <div className="form-group">
                            <label>Estimated Hours</label><code>*</code>
                            <input
                                required
                                type="number"
                                name="Estimated hours"
                                className="form-control"
                                placeholder="Estimated Hours"
                                value={estimatedEffortHrs}
                                onChange={e => setEstimatedEffortHrs(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.EstimatedEffortHrs}</span>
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
                                        name="Due date type"
                                        className="custom-select"
                                        value={dueDateApproaches}
                                        onChange={e => setDueDateApproaches(e.target.value)}
                                    >
                                        <option value="AFTER_TODAY">After Project Start</option>
                                        <option value="BEFORE_START">Before Construction</option>
                                        <option value="BEFORE_OCCUPANCY">Before Occupancy</option>
                                        <option value="AFTER_OCCUPANCY">After Occupancy</option>
                                        <option value="AFTER_START">After Construction</option>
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
                                        name="Dead line type"
                                        className="custom-select"
                                        value={deadlineApproaches}
                                        onChange={e => setDeadlineApproaches(e.target.value)}
                                    >
                                        <option value="AFTER_TODAY">After Project Start</option>
                                        <option value="BEFORE_START">Before Construction</option>
                                        <option value="BEFORE_OCCUPANCY">Before Occupancy</option>
                                        <option value="AFTER_OCCUPANCY">After Occupancy</option>
                                        <option value="AFTER_START">After Construction</option>
                                    </select>
                                    <span className='font-italic text-danger small'>{errors?.DeadlineApproaches}</span>
                                </div>

                            </div>
                        </div>

                        <div className="form-group">
                            <label>Parent Task</label>
                            <select
                                name="Parent task"
                                className="custom-select"
                                value={parentTaskAdminGuid}
                                onChange={e => setParentTaskAdminGuid(e.target.value)}
                            >
                                <option value="">Select</option>
                                {tasks.sort((a, b) => (a.taskName > b.taskName) ? 1 : -1)
                                    .map(task => (task.isActive &&
                                        <option
                                            key={task.guid}
                                            value={task.guid}
                                        >
                                            {task.taskName}
                                        </option>
                                    ))}
                            </select>
                            <span className='font-italic text-danger small'>{errors?.ParentTask}</span>
                        </div>

                    </div>

                    <div className='col-md-12 col-lg-6'>

                        <div className="form-group">
                            <label>Task Owner</label><code>*</code>
                            <select
                                required
                                name="Task owner"
                                className="custom-select"
                                value={taskOwnerGroup}
                                onChange={e => setTaskOwnerGroup(e.target.value)}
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
                            <span className='font-italic text-danger small'>{errors?.TaskOwnerGroup}</span>
                        </div>

                        <div className="form-group">
                            <label>Select Project Types</label>
                            <Multiselect
                                options={typeOptions}
                                closeOnSelect={false}
                                closeIcon='circle'
                                displayValue="name"
                                placeholder='Select'
                                avoidHighlightFirstOption={true}
                                onSelect={(e) => setProjectTypes(e)}
                                onRemove={(e) => setProjectTypes(e)}
                            />
                            <span className='font-italic text-danger small'>{errors?.ProjectTypes}</span>
                        </div>

                        <div className="form-group clear-fix">
                            <label>Description</label>
                            <textarea
                                rows='3'
                                name="Description"
                                className='form-control'
                                placeholder='Task Description'
                                onChange={(e) => setNotes(e.target.value)}
                            />
                            <span className='font-italic text-danger small'>{errors?.TaskDescription}</span>
                        </div>

                        <div className="form-group">
                            <input
                                name="Advanced calculation"
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => { setIsChecked(!isChecked) }}
                            />
                            <label className='ml-3'>Skip From Advanced Calculation</label>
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

export default TaskSettingsCreate;