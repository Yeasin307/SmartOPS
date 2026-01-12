import { useState } from "react";
import { Paper, TableContainer, Table, TableBody, TableHead, TableRow, TableCell, IconButton } from '@mui/material';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { RemoveCircle } from "@mui/icons-material";
import dayjs from "dayjs";
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import Select from 'react-select';
import { Link } from "react-router-dom";
import { get, post, del } from "../../utils/httpHelper";
import TaskEdit from "./TaskEdit";
import useAuth from "../../hooks/useAuth";

const SubTask = ({
  task,
  setTasks,
  projectGuid,
  users,
  url
}) => {
  const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [subTasks, setSubTasks] = useState(task?.subTasks);
  const [subtask, setSubtask] = useState("");
  const [dueDate, setDueDate] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [assignedTo, setAssignedTo] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [subTaskEdit, setSubTaskEdit] = useState({});
  const [showSubTask, setShowSubTask] = useState(false);
  const [selectedRow, setSelectedRow] = useState("");
  dayjs.extend(isSameOrBefore);

  const addSubTask = async (e) => {
    e.preventDefault();

    if (!assignedTo.value) {
      return setErrors({ AssignedUserGuid: 'Subtask must be assigned to a user.' });
    }

    if (dayjs(deadline).isSameOrBefore(dayjs(dueDate))) {
      return setErrors({ Deadline: 'Deadline must be after due date.' });
    }

    setLoading(true);
    try {
      const res = await post("/api/Task/Create",
        {
          taskName: subtask,
          taskDescription: "",
          projectGuid: task?.project?.guid,
          taskAdminGuid: null,
          dueDate,
          deadline,
          assignedUserGuid: assignedTo.value,
          parentTaskGuid: task.guid,
          taskType: "SUBTASK",
          requiredHours: null,
          progress: 0
        });
      if (res?.success === true) {
        setSubtask("");
        setDueDate(null);
        setDeadline(null);
        setAssignedTo({
          label: 'Select',
          value: null
        });
        setErrors({});
        const taskRes = await get(`/api/Task/${task?.guid}`);
        const tasksRes = await get(url ? url : `/api/Task/GetProjectTasks/${projectGuid}`);
        setSubTasks(taskRes?.data?.subTasks);
        setTasks(tasksRes?.data);
        setLoading(false);
        setColor("info");
        setSeverity("success");
        setAlertMessage("Added Subtask Successfully");
        setAlert(true);
      }
    } catch (error) {
      setLoading(false);
      error?.response?.data?.errors && setErrors(error.response.data.errors);
      if (error?.response?.data?.message) {
        setColor("error");
        setSeverity("error");
        setAlertMessage(error.response.data.message);
        setAlert(true);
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

  const openSubTaskEditModal = (data) => {
    setSubTaskEdit(data);
    setShowSubTask(true);
  };

  const deleteSubTask = async (row) => {
    setSelectedRow(row.guid);
    try {
      const res = await del(`/api/Task/${row?.guid}/DeleteSubtask`);
      if (res?.success === true) {
        const taskRes = await get(`/api/Task/${task?.guid}`);
        const tasksRes = await get(url ? url : `/api/Task/GetProjectTasks/${projectGuid}`);
        setSubTasks(taskRes?.data?.subTasks);
        setTasks(tasksRes?.data);
        setColor("info");
        setSeverity("success");
        setAlertMessage("Deleted Subtask Successfully");
        setAlert(true);
        setSelectedRow("");
      }
    }
    catch (error) {
      setColor("error");
      setSeverity("error");
      setAlertMessage(error?.response?.data?.message);
      setAlert(true);
      setSelectedRow("");
    }
  }

  return (
    <>
      <form
        onSubmit={addSubTask}
        className="row"
      >
        <div className="input-group col-11 row">

          <div className="col-3 ">
            <label className="text-xs">SUBTASK<code>*</code></label>
            <input
              required
              type="text"
              value={subtask}
              placeholder="Name"
              className="form-control"
              style={{ height: '32px', minHeight: "32px" }}
              onChange={(e) => setSubtask(e.target.value)}
            />
            <span className='font-italic text-danger small'>{errors?.TaskName}</span>
          </div>

          <div className="col-3">
            <label className="text-xs">ASSIGNED TO<code>*</code></label>
            <Select
              styles={{
                control: base => ({
                  ...base,
                  height: "32px",
                  minHeight: "32px"
                })
              }}
              options={userOptions}
              value={assignedTo}
              onChange={(value) => setAssignedTo(value)}
            />
            <span className='font-italic text-danger small'>{errors?.AssignedUserGuid}</span>
          </div>

          <div className="col-3">
            <label className="text-xs">DUE DATE<code>*</code></label>
            <DesktopDatePicker
              className="form-control mui-datepicker-padding-subtask"
              format='DD MMMM YYYY'
              slotProps={{ textField: { required: true } }}
              value={dueDate && dayjs(dueDate)}
              onChange={(value) => setDueDate(dayjs(value).format('YYYY-MM-DD'))}
            />
            <span className='font-italic text-danger small'>{errors?.DueDate}</span>
          </div>

          <div className="col-3">
            <label className="text-xs">DEADLINE<code>*</code></label>
            <DesktopDatePicker
              className="form-control mui-datepicker-padding-subtask"
              format='DD MMMM YYYY'
              slotProps={{ textField: { required: true } }}
              value={deadline && dayjs(deadline)}
              onChange={(value) => setDeadline(dayjs(value).format('YYYY-MM-DD'))}
            />
            <span className='font-italic text-danger small'>{errors?.Deadline}</span>
          </div>

        </div>

        <div className="input-group col-1">
          <div>
            <label className="text-xs" style={{ visibility: 'hidden' }}>BTN</label>
            <br />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: '2px 12px' }}
              hidden={loading}
            >
              +
            </button>
            <button
              disabled
              type="submit"
              className="btn btn-primary"
              style={{ padding: '2px 12px' }}
              hidden={!loading}
            >
              <i className="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>

      </form>

      {subTasks?.length > 0 &&
        <TableContainer component={Paper} sx={{ width: '90%', marginTop: '12px' }}>
          <Table sx={{ minWidth: 650 }} aria-label="simple table">
            <TableHead sx={{ backgroundColor: '#f1f1f1' }}>
              <TableRow>
                <TableCell sx={{ paddingY: '4px' }}>Task Name</TableCell>
                <TableCell sx={{ paddingY: '4px' }}>Assigned To</TableCell>
                <TableCell sx={{ paddingY: '4px' }}>Due Date</TableCell>
                <TableCell sx={{ paddingY: '4px' }}>Deadline</TableCell>
                <TableCell sx={{ paddingY: '4px' }}>Status</TableCell>
                <TableCell sx={{ paddingY: '4px', textAlign: 'center' }}>Delete</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subTasks?.map((row) => (
                <TableRow
                  key={row.guid}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell component="th" scope="row" sx={{ paddingY: '4px' }}>
                    <Link
                      style={{ pointerEvents: 'initial' }}
                      onClick={() => openSubTaskEditModal(row)}
                    >
                      {row.taskName}
                    </Link>
                  </TableCell>
                  <TableCell sx={{ paddingY: '4px' }}>{row.assignedUser?.name}</TableCell>
                  <TableCell sx={{ paddingY: '4px' }}>{row.dueDate && dayjs(row.dueDate).format('DD MMM YYYY')}</TableCell>
                  <TableCell sx={{ paddingY: '4px' }}>{row.dueDate && dayjs(row.deadline).format('DD MMM YYYY')}</TableCell>
                  <TableCell sx={{ paddingY: '4px' }}>{
                    row.status === 'IN_PROGRESS' ? 'In Progress' :
                      row.status === 'NOT_STARTED' ? 'Not Started' :
                        row.status === 'COMPLETED' ? 'Completed' :
                          row.status === 'OVERDUE' ? 'Overdue' :
                            row.status === 'DELAYED' ? 'Delayed' :
                              row.status === 'NOT_REQUIRED' ? 'Not Required' :
                                row.status}</TableCell>
                  <TableCell sx={{ paddingY: '4px', textAlign: 'center' }}>
                    <IconButton
                      aria-label="delete"
                      sx={{ padding: '0px', cursor: 'pointer', color: '#dc3545' }}
                      disabled={row.guid === selectedRow}
                      onClick={() => deleteSubTask(row)}
                    >
                      <RemoveCircle />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>}

      {showSubTask &&
        <TaskEdit
          projectGuid={projectGuid}
          show={showSubTask}
          setShow={setShowSubTask}
          setTasks={setTasks}
          setSubTasks={setSubTasks}
          siblingTasks={subTasks.filter(task => task.guid !== subTaskEdit.guid)}
          content={subTaskEdit}
          parentTaskGuid={task.guid}
          mainTask={task}
          urlForUpdateTasks={url}
          needle="subtask"
          openSubTaskEditModal={openSubTaskEditModal}
        />}

    </>
  );
};

export default SubTask;