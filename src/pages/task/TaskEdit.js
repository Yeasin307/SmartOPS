import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import { Box, CircularProgress, Tooltip } from "@mui/material";
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import Moment from "react-moment";
import Select from 'react-select';
import dayjs from "dayjs";
import { get, put } from "../../utils/httpHelper";
import SubTask from "./SubTask";
import TaskCancel from "./TaskCancel";
import SiblingTasks from "./SiblingTasks";
import Comments from "../../components/comments/Comments";
import Loader from "../../assets/images/infinity.gif";
import TaskHistory from "./TaskHistory";
import NotificationBell from "../../components/NotificationBell";
import getUsers from "../../assets/data/users/users.json";
import getTask from "../../assets/data/task/task.json";
import getProjectTasks from "../../assets/data/task/project-tasks.json";

const TaskEdit = ({
  projectGuid,
  show,
  setShow,
  tasks,
  setTasks,
  setSubTasks,
  siblingTasks,
  content,
  parentTaskGuid,
  mainTask,
  dashboardUrl,
  slaUrl,
  urlForUpdateTasks,
  needle,
  openSubTaskEditModal
}) => {
  const [users, setUsers] = useState([]);
  const [projectTasks, setProjectTasks] = useState([]);
  const [task, setTask] = useState({});
  const [updatedByUser, setUpdatedByUser] = useState({});
  const [assignedTo, setAssignedTo] = useState("");
  const [taskStatus, setTaskStatus] = useState("");
  const [parentTask, setParentTask] = useState("");
  const [parentTaskStatus, setParentTaskStatus] = useState("");
  const [dueDate, setDueDate] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [taskComplete, setTaskComplete] = useState(false);
  const [progress, setProgress] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [showSubtask, setShowSubtask] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [updateStatusLoading, setUpdateStatusLoading] = useState(false);
  const [title, setTitle] = useState("Click To Copy Task Link");

  const [loader, setLoader] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const notifySuccess = (message) => toast.success(message);
  const notifyError = (message) => toast.error(message);

  const updateFieldChanged = (data) => {
    let newArr = [...tasks];
    let index = newArr.findIndex((x) => x.guid === data.guid);
    newArr[index] = data;
    setTasks(newArr);
  };

  const selectStyle = {
    control: base => ({
      ...base,
      border: 0,
      boxShadow: "none",
      cursor: 'pointer'
    })
  };

  useEffect(() => {
    let timer;
    (async () => {
      setLoader(true);
      // const usersRes = await get("/api/Users/GetAll");
      // const taskRes = await get(`/api/Task/${content?.guid}`);
      setUsers(getUsers.data);
      setTask(getTask.data);
      setDisabled(getTask.data?.project?.stage === 'Declined' || getTask.data?.project?.stage === 'On_Hold' || getTask.data?.project?.stage === 'Service_Canceled');
      setUpdatedByUser(getTask.data?.updatedByUser);
      getTask.data?.assignedUser ?
        setAssignedTo({
          label: getTask.data.assignedUser.name,
          value: getTask.data.assignedUser.guid
        }) :
        setAssignedTo({
          label: 'Select',
          value: null
        });
      setTaskStatus(getTask.data?.status);

      getTask.data?.parentTask ? setParentTask(getTask.data.parentTask.guid) : setParentTask("");
      getTask.data?.parentTask ? setParentTaskStatus(getTask.parentTask.status) : setParentTaskStatus("");
      setDueDate(getTask.data?.dueDate);
      setDeadline(getTask.data?.deadline);
      setProgress(getTask.data?.progress);

      if (getTask.data?.status === "COMPLETED") {
        setTaskComplete(true);
      }
      timer = setTimeout(() => {
        setLoader(false);
      }, 2000);
    })();

    return () => clearTimeout(timer);
  }, [content]);

  useEffect(() => {
    (async () => {
      if (needle !== "subtask") {
        setLoading(true);
        // const res = await get(`/api/Task/GetProjectTasks/${projectGuid}`);
        setProjectTasks(getProjectTasks.data);
        setLoading(false);
      }
    })();
  }, [needle, projectGuid]);

  const updateTask = async (path, value) => {
    if (path === "STATUS" && value === "NOT_REQUIRED") {
      setShowNoteModal(true);
    }
    else {
      try {
        const res = await put(`/api/Task/${task.guid}/Update`,
          {
            path,
            value,
            comment: ""
          });

        if (needle === "project") {
          const projectTasksRes = await get(`/api/Task/GetProjectTasks/${projectGuid}`);
          setTasks(projectTasksRes?.data);
        }
        else if (needle === "dashboard") {
          updateFieldChanged(res?.data);
        }
        else if (needle === "slaTask") {
          const slaRes = await get(slaUrl);
          setTasks(slaRes?.data?.tasks);
        }
        else if (needle === "subtask") {
          const taskRes = await get(`/api/Task/${parentTaskGuid}`);
          setSubTasks(taskRes?.data?.subTasks);
          const tasksRes = await get(urlForUpdateTasks ? urlForUpdateTasks : `/api/Task/GetProjectTasks/${projectGuid}`);
          setTasks(tasksRes?.data);
        }

        setTask(res?.data);
        setProgress(res?.data?.progress);
        setTaskStatus(res?.data?.status);
        res?.data?.status === "COMPLETED"
          ? setTaskComplete(true)
          : setTaskComplete(false);
        res?.data?.parentTask ?
          setParentTask(res.data.parentTask.guid)
          : setParentTask("");
        res?.data?.parentTask ?
          setParentTaskStatus(res.data.parentTask.status)
          : setParentTaskStatus("");
        res?.data?.dueDate ?
          setDueDate(res.data.dueDate)
          : setDueDate(null);
        res?.data?.deadline ?
          setDeadline(res.data.deadline)
          : setDeadline(null);
        setErrors({});
      } catch (error) {
        setErrors(error?.response?.data?.errors);
        notifyError(error?.response?.data?.message);
      }
    }
  };

  let userOptions = [{
    label: 'Select',
    value: null
  }];

  users.forEach(us => {
    if (us.isActive) {
      const obj = {};

      obj["label"] = us.name;
      obj["value"] = us.guid;

      userOptions.push(obj);
    }
  });

  const statusOptions = [
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Not Started', value: 'NOT_STARTED' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Overdue', value: 'OVERDUE' },
    { label: 'Delayed', value: 'DELAYED' },
    { label: 'Not Required', value: 'NOT_REQUIRED' }
  ];

  const askToComplete = async (e, taskGuid) => {
    e.preventDefault();
    try {
      const res = await put(`/api/Task/${taskGuid}/AskToComplete`, {});
      if (res?.success === true) {
        const taskRes = await get(`/api/Task/${task.guid}`);
        setTask(taskRes?.data);
        notifySuccess("Reminder sent!");
      }
    } catch (error) {
      notifyError("Something went wrong!");
    }
  };

  const handleTooltipOpen = () => {
    navigator.clipboard.writeText(window.location.origin.toString() + `/pm/project/${projectGuid}/show?__ref_task=${task.guid}&task_type=${task.taskType}`);
    setTitle("Link Copied");
  };

  const handleTooltipClose = () => {
    setTimeout(() => {
      setTitle("Click To Copy Task Link");
    }, 100);
  };

  return (
    <>
      <TaskCancel
        show={showNoteModal}
        setShow={setShowNoteModal}
        task={task}
        setTask={setTask}
        setTaskStatus={setTaskStatus}
        setProgress={setProgress}
        setTaskComplete={setTaskComplete}
        setTasks={setTasks}
        setSubTasks={setSubTasks}
        parentTaskGuid={parentTaskGuid}
        dashboardUrl={dashboardUrl}
        slaUrl={slaUrl}
        notRequiredTaskFlag={true}
      />

      <Modal
        show={show}
        dialogClassName={showHistory ? "modal-xl" : "task-modal"}
        backdrop="static"
        className="pt-5 pb-2"
        style={{ zIndex: '1201' }}
        onHide={() => setShow(false)}
      >
        <Modal.Header closeButton />
        <Modal.Body>
          {loader ?
            <img src={Loader} className="center" alt="" />
            :
            <div>
              <div className="row">

                <div className="col-md-12 col-lg-12 col-sm-12">

                  <div className="notification-top-bar text-primary" style={{ background: 'white' }} hidden={task?.project?.stage !== 'Declined'}>
                    <p>
                      PROJECT STATUS <span className="text-danger">DECLINED</span>. CHANGES OR MODIFICATIONS ON THIS PROJECT HAVE BEEN DISABLED.
                    </p>
                  </div>

                  <h5 className="text-center">
                    <b>
                      <u>
                        <a
                          href={`${window.location.origin.toString()}/pm/project/${task?.project?.guid}/show`}
                          target='_blank'
                          rel="noreferrer"
                          style={{ color: 'black' }}
                        >
                          {task?.project?.communityName} by {task?.project?.developer?.name} - {task?.project?.projectNumber}
                        </a>
                      </u>
                    </b>

                    <span className="float-right">

                      <Tooltip
                        arrow
                        title={title}
                        onClose={handleTooltipClose}
                      >
                        <i
                          className="far fa-copy"
                          style={{ cursor: 'pointer' }}
                          onClick={handleTooltipOpen}
                        />
                      </Tooltip>

                      &emsp;

                      {showHistory ?
                        <i
                          className="fas fa-arrow-left text-primary"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setShowHistory(!showHistory)}
                        />
                        :
                        <i
                          className="fas fa-history text-warning"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setShowHistory(!showHistory)}
                        />
                      }

                    </span>

                  </h5>

                </div>

                <br />

                <div
                  className="row"
                  style={{ pointerEvents: disabled ? "none" : null }}
                >
                  <div className="col-lg-4 col-md-4 col-sm-12 row" hidden={showHistory}>

                    <div className="col-lg-10 col-md-10 col-sm-8">
                      <span
                        className="text-sm"
                        style={{ color: "#337ab7", fontWeight: "bold", paddingLeft: '12px' }}
                      >
                        {task?.taskNumber}
                      </span>
                      <input
                        type="text"
                        className={errors?.taskName ? "text-lg form-control is-invalid" : "text-lg form-control"}
                        style={{ border: "none" }}
                        defaultValue={task?.taskName}
                        onBlur={e => updateTask("TASK_NAME", e.target.value)}
                      />
                    </div>

                    <div className='col-lg-2 col-md-2 col-sm-4'>
                      <br />
                      <span className="nav-link" data-toggle="dropdown">
                        {task?.priority === 1 ?
                          <i
                            className="fas fa-flag"
                            style={{ color: "#2acfae", cursor: "pointer" }}
                            title="NORMAL"
                          />
                          : task?.priority === 2 ?
                            <i
                              className="fas fa-flag"
                              style={{ color: "#a47aad", cursor: "pointer" }}
                              title="MEDIUM"
                            />
                            : task?.priority === 3 ?
                              <i
                                className="fas fa-flag"
                                style={{ color: "#ffc300", cursor: "pointer" }}
                                title="HIGH"
                              />
                              : null}
                      </span>

                      <div className="dropdown-menu dropdown-menu-lg dropdown-menu-right">
                        <span
                          className="dropdown-item"
                          onClick={() => updateTask("PRIORITY", 1)}
                        >
                          <div className="media">
                            <div className="media-body">
                              <h3 className="dropdown-item-title">
                                <div
                                  className="fas fa-flag"
                                  style={{ color: "#2ACFAE", cursor: "pointer" }}
                                  title="NORMAL"
                                ></div>
                                &nbsp; &nbsp; NORMAL
                              </h3>
                            </div>
                          </div>
                        </span>

                        <span
                          className="dropdown-item"
                          onClick={() => updateTask("PRIORITY", 2)}
                        >
                          <div className="media">
                            <div className="media-body">
                              <h3 className="dropdown-item-title">
                                <div
                                  className="fas fa-flag"
                                  style={{ color: "#A47AAD", cursor: "pointer" }}
                                  title="MEDIUM"
                                ></div>
                                &nbsp; &nbsp; MEDIUM
                              </h3>
                            </div>
                          </div>
                        </span>

                        <span
                          className="dropdown-item"
                          onClick={() => updateTask("PRIORITY", 3)}
                        >
                          <div className="media">
                            <div className="media-body">
                              <h3 className="dropdown-item-title">
                                <div
                                  className="fas fa-flag"
                                  style={{ color: "#FFC300", cursor: "pointer" }}
                                  title="HIGH"
                                ></div>
                                &nbsp; &nbsp; HIGH
                              </h3>
                            </div>
                          </div>
                        </span>

                      </div>
                    </div>

                  </div>

                  <div className="col-lg-4 col-md-4 col-sm-12 row" hidden={showHistory}>
                    <div className='col-lg-8 col-md-8 col-sm-6'>
                      <small>
                        {progress}% Complete &nbsp; &nbsp; &nbsp;
                      </small>
                      <input
                        style={{ width: '100%', cursor: 'pointer' }}
                        type="range"
                        name="progress"
                        min="0"
                        max="100"
                        step="1"
                        value={progress}
                        onChange={e => setProgress(e.target.value)}
                        onMouseUp={e => updateTask("PROGRESS", e.target.value)}
                      ></input>
                    </div>

                    <div className='col-lg-4 col-md-4 col-sm-6'>
                      {taskComplete ? (
                        <button className="btn btn-circle btn-md btn-success">
                          <i className="fas fa-check fa-2x"></i>
                        </button>
                      ) : (
                        <button
                          className="btn btn-block btn-outline-secondary btn-circle btn-md"
                          onClick={() => updateTask("STATUS", "COMPLETED")}
                        >
                          <i className="fas fa-check fa-2x"></i>
                        </button>
                      )}
                    </div>

                  </div>

                  <div
                    className="col-lg-4 col-md-4 col-sm-12 text-right"
                    hidden={showHistory}
                  >
                  </div>

                  <div
                    className="col-lg-12 col-md-12 col-sm-12 row"
                    hidden={showHistory}
                    style={{
                      paddingTop: '10px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid #dcdcdc',
                      borderTop: '1px solid #dcdcdc'
                    }}
                  >

                    <div className="col-lg-2 col-md-2 col-sm-4">
                      <label className="">Assigned &nbsp;

                        <i
                          hidden={((task?.notifiedOwnerAt !== null) && (dayjs().diff(dayjs(`${task?.notifiedOwnerAt} UTC`)) < 86400000)) || !task?.assignedUser}
                          className="text-right text-warning fas fa-bell"
                          style={{ cursor: 'pointer' }}
                          title="Send a reminder"
                          onClick={(e) => askToComplete(e, task.guid)}
                        />

                        <i
                          hidden={(task?.notifiedOwnerAt === null) || (dayjs().diff(dayjs(`${task?.notifiedOwnerAt} UTC`)) > 86400000) || !task?.assignedUser}
                          className="text-right text-secondary fas fa-bell-slash"
                          style={{ cursor: 'pointer' }}
                          title="Reminder is disabled for this task"
                        />

                      </label>

                      <Select
                        styles={selectStyle}
                        options={userOptions}
                        value={assignedTo}
                        onChange={(value) => {
                          updateTask("ASSIGNED_TO", value.value);
                          setAssignedTo(value);
                        }}
                      />

                    </div>

                    {needle === "subtask" ?
                      <div className="col-lg-3 col-md-3 col-sm-4 task-block">

                        <span className="float-left">
                          <label className="">Main Task</label>
                        </span>

                        <select
                          disabled
                          className="custom-select"
                          style={{ border: "0", boxShadow: "none" }}
                          value={parentTaskGuid}
                        >
                          <option value={parentTaskGuid}>{mainTask?.taskName}</option>
                        </select>

                      </div>
                      :
                      <div className="col-lg-3 col-md-3 col-sm-4 task-block">

                        <span className="float-left">
                          {parentTaskStatus ? (
                            parentTaskStatus === "COMPLETED" ? (
                              <label className="">Prerequisite Task</label>
                            ) : (
                              <label className="">Prerequisite Task<span className="text-danger"> <b>!</b></span></label>
                            )
                          ) : <label className="">Prerequisite Task</label>}
                        </span>

                        <select
                          required
                          className="custom-select"
                          style={{ border: "0", boxShadow: "none", cursor: 'pointer' }}
                          value={parentTask === null ? null : parentTask}
                          onChange={(e) => {
                            setParentTask(e.target.value);
                            updateTask("PARENT_TASK", e.target.value,);
                          }}
                        >
                          <option value="">None</option>
                          {loading && <option disabled value="">Loading...</option>}
                          {projectTasks
                            ?.filter(tsk => tsk.status !== 'NOT_REQUIRED' && tsk.guid !== task?.guid)
                            .map(tsk => (
                              <option key={tsk.guid} value={tsk.guid}>{tsk.taskName}</option>
                            ))}
                        </select>

                        <span className="float-left text-xs">
                          {parentTaskStatus &&
                            parentTaskStatus === "COMPLETED" ?
                            <span className="text-xs text-success">
                              Completed
                            </span>
                            :
                            <span
                              className="text-xs"
                              style={{ color: 'red' }}
                            >
                              To be completed
                              <b>
                                {task?.parentTask?.assignedUser ? ' - by ' + task?.parentTask?.assignedUser?.name + '' : ''}
                              </b>
                              {(task?.parentTask?.assignedUser && (task?.parentTask?.notifiedOwnerAt === null || (dayjs().diff(dayjs(`${task?.parentTask?.notifiedOwnerAt} UTC`)) > 86400000))) &&
                                <NotificationBell
                                  parentTaskGuid={task?.parentTask?.guid}
                                  task={task}
                                  setTask={setTask}
                                />}
                            </span>
                          }
                        </span>

                      </div>
                    }

                    <div className="col-lg-3 col-md-3 col-sm-8 row task-block">

                      <div className="col-6">
                        <label>DueDate</label>
                        <DesktopDatePicker
                          format='DD MMMM YYYY'
                          value={dayjs(dueDate)}
                          onChange={(value) => updateTask("DUEDATE", dayjs(value).format('YYYY-MM-DD'))}
                        />
                        <span className='font-italic text-danger small'>{errors?.DueDate}</span>
                      </div>

                      <div className="col-6">
                        <label>Deadline</label>
                        <DesktopDatePicker
                          format='DD MMMM YYYY'
                          value={dayjs(deadline)}
                          onChange={(value) => updateTask("DEADLINE", dayjs(value).format('YYYY-MM-DD'))}
                        />
                        <span className='font-italic text-danger small'>{errors?.Deadline}</span>
                      </div>

                    </div>

                    <div className="col-lg-2 col-md-2 col-sm-4 task-block">
                      <label>Status</label>
                      {updateStatusLoading ?
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                          <CircularProgress />
                        </Box>
                        :
                        <select
                          required
                          className="custom-select"
                          style={{ border: "0", boxShadow: "none", cursor: 'pointer' }}
                          value={taskStatus}
                          onChange={async (e) => {
                            setUpdateStatusLoading(true);
                            await updateTask("STATUS", e.target.value);
                            setUpdateStatusLoading(false);
                          }}
                        >
                          {statusOptions.map((data, i) => <option key={i} value={data.value}>{data.label}</option>)}
                        </select>}
                    </div>

                    <div className="col-lg-2 col-md-2 col-sm-4 task-block">
                      <label>Latest Modified By</label>
                      <div className="text-md" style={{ paddingTop: '5px' }}>
                        {updatedByUser?.name} On{" "}
                        {task?.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">
                          {task.updatedAt}
                        </Moment>
                        }
                      </div>
                    </div>
                  </div>

                  <div
                    className={`${showSubtask ? "col-lg-5 col-md-5 col-sm-12" : "col-lg-12 col-md-12 col-sm-12"}`}
                    hidden={showHistory}
                  >
                    <div className="row">
                      <div
                        className="card direct-chat direct-chat-primary"
                        style={{ minHeight: "60vh", minWidth: "100%" }}
                      >

                        <div className="card-header">
                          <h3 className="card-title text-primary">Comments</h3>
                          <button
                            className="btn btn-sm btn-primary btn-flat float-right"
                            onClick={() => setShowSubtask(!showSubtask)}
                          >
                            {
                              showSubtask ?
                                <i className="fas fa-angle-right "></i>
                                :
                                <i className="fas fa-angle-left "></i>
                            }
                          </button>
                        </div>

                        <div className="card-body">
                          <div
                            className="direct-chat-messages"
                            style={{ minHeight: "100%" }}
                          >
                            {task?.guid &&
                              <Comments
                                taskGuid={task.guid}
                              />}
                          </div>
                        </div>

                      </div>
                    </div>

                  </div>

                  <div className="col-lg-7 col-md-7 col-sm-6" hidden={showHistory || !showSubtask}>
                    <div className="row" style={{ paddingTop: '25px' }}>
                      <div className="col-lg-12 col-md-12 col-sm-12">
                        {needle === "subtask" ?
                          <SiblingTasks
                            mainTask={mainTask}
                            siblingTasks={siblingTasks}
                            openSubTaskEditModal={openSubTaskEditModal}
                          />
                          :
                          <SubTask
                            task={task}
                            setTasks={setTasks}
                            projectGuid={projectGuid}
                            users={users}
                            url={dashboardUrl}
                          />
                        }
                      </div>

                    </div>
                  </div>

                </div>

                <div className="col-lg-12 col-md-12">
                  {showHistory &&
                    <TaskHistory
                      taskGuid={content.guid}
                    />}
                </div>

              </div>
            </div>
          }
        </Modal.Body>
      </Modal >
    </>
  );
};

export default TaskEdit;