import { useState, useEffect } from "react";
import dayjs from 'dayjs';
import { toast } from "react-toastify";
import Select from "react-select";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { get, post } from "../../utils/httpHelper";
import getTaskAdmin from "../../assets/data/task-admin/tasks-admin.json";
import getProjectTasks from "../../assets/data/project/tasks-by-project.json";
import getUsers from "../../assets/data/users/users.json";

const TaskCreate = ({ projectGuid, filteredTasks, setFilteredTasks, setModalIsOpen }) => {
  const [projectTasks, setProjectTasks] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [task, setTask] = useState({});
  const [taskAdminGuid, setTaskAdminGuid] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedUser, setAssignedUser] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [deadlineDays, setDeadlineDays] = useState("");
  const [deadlineApproaches, setDeadlineApproaches] = useState("AFTER_TODAY");
  const [dueDate, setDueDate] = useState(null);
  const [dueDateDays, setDueDateDays] = useState("");
  const [dueDateApproaches, setDueDateApproaches] = useState("AFTER_TODAY");

  const [createFromTaskAdmin, setCreateFromTaskAdmin] = useState(false);
  const [showLoadingText, setShowLoadingText] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const notify = (message) => toast.success(message);

  useEffect(() => {
    (async () => {
      // const taskAdminRes = await get("/api/TaskAdmin/GetAll");
      // const projectTasksRes = await get(`/api/Task/GetProjectTasks/${projectGuid}`);
      // const usersRes = await get("/api/Users/GetAll");
      setTasks(getTaskAdmin.data);
      setProjectTasks(getProjectTasks.data);
      setUsers(getUsers.data);
    })();
  }, [projectGuid]);

  useEffect(() => {
    (async () => {
      if (dueDateDays && dueDateApproaches && deadlineDays && deadlineApproaches) {
        setShowLoadingText(true);
        try {
          const res = await post("/api/Task/CalculateDueDateAndDeadline",
            {
              projectId: projectGuid,
              dueDateDays,
              dueDateApproaches,
              deadlineDays,
              deadlineApproaches
            });
          setErrors({});
          setDueDate(res?.dueDate);
          setDeadline(res?.deadline);
          setShowLoadingText(false);
        } catch (error) {
          setErrors(error?.response?.data?.errors);
          setShowLoadingText(false);
        }
      }
    })();
  }, [dueDateDays, dueDateApproaches, deadlineDays, deadlineApproaches, projectGuid]);

  const generateTask = async (opt) => {
    setShowLoadingText(true);
    const res = await get(`/api/Task/${projectGuid}/GetTaskBlueprint/${opt.value}`);
    setTask(res?.data);
    setTaskAdminGuid(res?.data?.guid);
    setTitle(res?.data?.taskName);
    setDueDate(new Date(res?.data?.dueDate));
    setDeadline(new Date(res?.data?.deadline));
    setDescription(res?.data?.description);
    setShowLoadingText(false);
  };

  function taskExists(guid) {
    return projectTasks.some(function (task) {
      return task.taskAdminGuid === guid;
    });
  };

  const taskOptions = [];

  tasks?.forEach(task => {
    if (!taskExists(task.guid)) {
      const obj = {};
      obj["label"] = task.taskName;
      obj["value"] = task.guid;

      taskOptions.push(obj);
    }
  });

  const userOptions = [];

  userOptions.push({
    label: 'Select',
    value: null
  });

  users.forEach(us => {
    const obj = {};
    if (us.isActive) {
      obj["label"] = us.name;
      obj["value"] = us.guid;

      userOptions.push(obj);
    }
  });

  const create = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post("/api/Task/Create",
        {
          taskName: title,
          taskDescription: description,
          projectGuid,
          taskAdminGuid,
          dueDate: dayjs(dueDate).format('YYYY-MM-DD'),
          deadline: dayjs(deadline).format('YYYY-MM-DD'),
          assignedUserGuid: assignedUser ? assignedUser.value : null,
          parentTaskGuid: null,
          requiredHours: 0,
          progress: 0,
          taskType: "PROJECT_TASK",
          taskSettings: (dueDateDays && deadlineDays) ? {
            projectId: projectGuid,
            dueDateDays,
            dueDateApproaches,
            deadlineDays,
            deadlineApproaches
          } : null
        });
      if (res?.success === true) {
        setLoading(false);
        setErrors({});
        e.target.reset();
        setFilteredTasks([res.data, ...filteredTasks]);
        setModalIsOpen(false);
        notify("Task has been created");
      }
    } catch (error) {
      setErrors(error?.response?.data?.errors);
      setLoading(false);
    }
  };

  return (
    <form
      id="task-create"
      onSubmit={create}
    >
      <div className="container">
        <div
          className="form-group"
          hidden={createFromTaskAdmin}
        >
          <label>Title</label><code>*</code>
          <input
            type="text"
            className="form-control"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <span className='font-italic text-danger small'>{errors?.TaskName}</span>
        </div>

        <div
          className="form-group"
          hidden={!createFromTaskAdmin}
        >
          <label>Tasks</label><code>*</code>
          <Select
            placeholder="Task"
            className="font-italic"
            options={taskOptions}
            value={{ label: task.taskName, value: task.guid }}
            onChange={(opt) => generateTask(opt)}
          />
          <span className='font-italic text-danger small'>{errors?.TaskAdminGuid}</span>
        </div>

        <div className="form-group row" hidden={!createFromTaskAdmin}>
          <div className="col-6">
            <label>Due Date</label><code>*</code>
            <DatePicker
              className="form-control"
              format='DD MMMM YYYY'
              value={dueDate && dayjs(dueDate)}
              onChange={(value) => setDueDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            <span className='font-italic text-danger small'>{errors?.DueDate}</span>
            <div
              className="text-primary pt-3"
              hidden={!showLoadingText}
            >
              Calculating dates
            </div>
          </div>

          <div className="col-6">
            <label>Deadline</label><code>*</code>
            <DatePicker
              className="form-control"
              format='DD MMMM YYYY'
              value={deadline && dayjs(deadline)}
              onChange={(value) => setDeadline(dayjs(value).format('YYYY-MM-DD'))}
            />
            <span className='font-italic text-danger small'>{errors?.Deadline}</span>
            <span className='font-italic text-danger small'> {errors?.invalid ? errors.invalid[0] : null}</span>
            <div
              className="text-primary pt-3"
              hidden={!showLoadingText}
            >
              Calculating dates
            </div>
          </div>
        </div>

        <div className="form-group row" hidden={createFromTaskAdmin}>

          <div className="col-8 row bg-light p-3">

            <small className="pb-2"><strong>Fill out all four input fields to get the automatic due date and deadline date.</strong></small>

            <div className='col-6'>
              <label>Due Date Count</label>
              <input
                type="number"
                name="Due date days"
                className="form-control"
                placeholder="Due days"
                value={dueDateDays}
                onChange={e => setDueDateDays(e.target.value)}
              />
              <span className='font-italic text-danger small'>{errors?.DueDateDays}</span>
            </div>

            <div className='col-6'>
              <label>Due Date Completes</label>
              <select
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

            <div className='col-6 pt-3'>
              <label>Deadline Count</label>
              <input
                type="number"
                name="Dead line days"
                className="form-control"
                placeholder="Deadline days"
                value={deadlineDays}
                onChange={e => setDeadlineDays(e.target.value)}
              />
              <span className='font-italic text-danger small'>{errors?.DeadlineDays}</span>
            </div>

            <div className='col-6 pt-3'>
              <label>Deadline Completes</label>
              <select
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

          <div className="col-4 row p-3">

            <small className="invisible pb-2"><strong >...</strong></small>

            <div className="col-12 manual-task">
              <label>Due Date</label><code>*</code>
              <DatePicker
                className="form-control"
                format='DD MMMM YYYY'
                value={dueDate && dayjs(dueDate)}
                onChange={(value) => {
                  setDueDate(dayjs(value).format('YYYY-MM-DD'));
                  setDeadlineDays("");
                  setDeadlineApproaches("AFTER_TODAY");
                  setDueDateDays("");
                  setDueDateApproaches("AFTER_TODAY");
                }}
              />
              <span className='font-italic text-danger small'>{errors?.DueDate}</span>
              <div
                className="text-primary"
                hidden={!showLoadingText}
              >
                Calculating dates
              </div>
            </div>

            <div className="col-12 manual-task pt-3">
              <label>Deadline</label><code>*</code>
              <DatePicker
                className="form-control"
                format='DD MMMM YYYY'
                value={deadline && dayjs(deadline)}
                onChange={(value) => {
                  setDeadline(dayjs(value).format('YYYY-MM-DD'));
                  setDeadlineDays("");
                  setDeadlineApproaches("AFTER_TODAY");
                  setDueDateDays("");
                  setDueDateApproaches("AFTER_TODAY");
                }}
              />
              <span className='font-italic text-danger small'>{errors?.Deadline}</span>
              <span className='font-italic text-danger small'> {errors?.invalid ? errors.invalid[0] : null}</span>
              <div
                className="text-primary"
                hidden={!showLoadingText}
              >
                Calculating dates
              </div>
            </div>

          </div>

        </div>

        <div className={`form-group ${createFromTaskAdmin && "pt-3"}`}>
          <label>Assign to</label>
          <Select
            options={userOptions}
            value={assignedUser}
            onChange={(opt) => setAssignedUser(opt)}
          />
          <span className='font-italic text-danger small'>{errors?.AssignedUserGuid}</span>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            className="form-control"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <span className='font-italic text-danger small'>{errors?.Description}</span>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block btn-flat"
          disabled={loading}
        >
          {loading && <i className="fas fa-spinner fa-spin"></i>}
          {loading && <span> Creating</span>}
          {!loading && <span> Create</span>}
        </button>

        <div hidden={createFromTaskAdmin}>
          <div className="text-center py-1">-OR-</div>
          <span
            className="btn btn-success btn-block btn-flat"
            style={{ cursor: "pointer" }}
            hidden={createFromTaskAdmin}
            onClick={() => {
              setCreateFromTaskAdmin(true);
              setTitle("");
              setDeadlineDays("");
              setDeadlineApproaches("AFTER_TODAY");
              setDueDateDays("");
              setDueDateApproaches("AFTER_TODAY");
              setDeadline(null);
              setDueDate(null);
              setAssignedUser(null);
              setDescription("");
            }}
          >
            CREATE FROM TASK ADMIN
          </span>
        </div>

        <div hidden={!createFromTaskAdmin}>
          <div className="text-center py-1">-OR-</div>
          <span
            className="btn bg-navy btn-block btn-flat"
            style={{ cursor: "pointer" }}
            hidden={!createFromTaskAdmin}
            onClick={() => {
              setCreateFromTaskAdmin(false);
              setTask({});
              setTitle("");
              setTaskAdminGuid(null);
              setDeadline(null);
              setDueDate(null);
              setAssignedUser(null);
              setDescription("");
            }}
          >
            <i className="fas fa-solid fa-arrow-left"></i>
            &nbsp; BACK
          </span>
        </div>

      </div>
    </form>
  );
};

export default TaskCreate;
