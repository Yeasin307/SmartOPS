import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Typography, Breadcrumbs } from '@mui/material';
import { Visibility, Edit, CheckCircle } from '@mui/icons-material';
import { Button, Modal } from "react-bootstrap";
import Moment from 'react-moment';
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { get, put } from "../../utils/httpHelper";
import getTasksAdmin from "../../assets/data/task-admin/tasks-admin.json";
import TaskSettingsCreate from "./TaskSettingsCreate";
import TaskSettingsView from "./TaskSettingsView";
import TaskSettingsEdit from "./TaskSettingsEdit";
import useAuth from "../../hooks/useAuth";

const TasksSettings = () => {
  const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState({});
  const [createShow, setCreateShow] = useState(false);
  const [viewShow, setViewShow] = useState(false);
  const [editShow, setEditShow] = useState(false);
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Project Task Admin";
      showLoader();
      // const res = await get('/api/TaskAdmin/GetAll');
      setTasks(getTasksAdmin.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 1000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const view = (row) => {
    setTask(row);
    setViewShow(true);
  }

  const edit = (row) => {
    setTask(row);
    setEditShow(true);
  }

  const changeActiveStatus = (row) => {
    setTask(row);
    setConfirmationModalOpen(true);
  }

  const handleChangeActiveStatus = () => {
    put(`/api/TaskAdmin/${task?.guid}/UpdateStatus`, {})
      .then((res) => {
        if (res?.success === true) {
          setConfirmationModalOpen(false);
          setColor("info");
          setSeverity("success");
          setAlertMessage("Updated Status Successfully");
          setAlert(true);
          const updatedTasks = tasks.map(tsk => {
            if (tsk.guid === task?.guid) {
              tsk.isActive = !tsk.isActive;
            }
            return tsk;
          });
          setTasks(updatedTasks);
        }
      })
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'sortableValue',
        header: 'SEQUENCE NO',
        size: 50
      },
      {
        accessorKey: 'taskName',
        header: 'TASK NAME',
        size: 150,
        Cell: ({ row }) => (row.original.code + ' ' + row.original.taskName)
      },
      {
        accessorKey: 'dueDateDays',
        header: 'DUE DATE (+Days)',
        size: 200,
        Cell: ({ row }) => (`${row.original.dueDateDays} days
          ${row.original.dueDateApproaches === "AFTER_TODAY" ? 'after project start'
            : row.original.dueDateApproaches === "BEFORE_START" ? 'before construction'
              : row.original.dueDateApproaches === "BEFORE_OCCUPANCY" ? 'before occupancy'
                : row.original.dueDateApproaches === "AFTER_OCCUPANCY" ? 'after occupancy'
                  : row.original.dueDateApproaches === "AFTER_START" ? 'after construction'
                    : null}`)
      },
      {
        accessorKey: 'deadlineDays',
        header: 'DEADLINE (+Days)',
        size: 200,
        Cell: ({ row }) => (`${row.original.deadlineDays} days
          ${row.original.deadlineApproaches === "AFTER_TODAY" ? 'after project start'
            : row.original.deadlineApproaches === "BEFORE_START" ? 'before construction'
              : row.original.deadlineApproaches === "BEFORE_OCCUPANCY" ? 'before occupancy'
                : row.original.deadlineApproaches === "AFTER_OCCUPANCY" ? 'after occupancy'
                  : row.original.deadlineApproaches === "AFTER_START" ? 'after construction'
                    : null}`)
      },
      {
        accessorKey: 'estimatedEffortHrs',
        header: 'ESTIMATED EFFORT (Hrs.)',
        size: 150,
        Cell: ({ cell }) => (cell.getValue() + ' hours')
      },
      {
        accessorKey: 'taskOwnerRole.name',
        header: 'TASK OWNER',
        size: 150,
        Cell: ({ cell }) => (cell.getValue())
      },
      {
        accessorKey: 'isActive',
        header: 'STATUS',
        size: 100,
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({ row }) => (
          <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
        )
      }
    ], []);

  return (
    <div>
      {loader}

      <Breadcrumbs
        aria-label="breadcrumb"
        sx={{
          color: 'black',
          backgroundColor: '#d1e0e0',
          height: '36px',
          padding: '8px'
        }}
      >
        <Link
          to="/"
          style={{ color: 'black', fontWeight: 'bold' }}
        >
          Home
        </Link>
        <Typography
          sx={{ color: 'black' }}
        >
          Project Task Admin
        </Typography>
      </Breadcrumbs>

      <div className="text-right my-2">
        <button
          onClick={() => setCreateShow(true)}
          className="btn btn-sm btn-primary"
          hidden={!myPermissions.some(i => i.name === "CreateTaskAdmin")}
        >
          <i className="fas fa fa-plus"> </i> CREATE NEW
        </button>
      </div>

      {myPermissions.some(i => i.name === "ReadTaskAdmin") &&
        <MaterialReactTable
          columns={columns}
          data={tasks}
          enableColumnFilterModes
          enableColumnOrdering
          enablePinning
          enableRowActions
          enableStickyHeader
          positionActionsColumn="last"
          getRowId={(row) => row.guid}
          enablePagination={false}
          enableGlobalFilter={false}
          initialState={{
            showColumnFilters: false
          }}
          muiTableContainerProps={{ sx: { maxHeight: '900px' } }}
          renderDetailPanel={({ row }) => (
            <ExpandedComponent data={row.original} />
          )}
          enableSorting={false}
          enableRowOrdering={myPermissions.some(i => i.name === "SortTaskAdmin")}
          muiTableBodyRowDragHandleProps={({ table }) => ({
            onDragEnd: () => {
              const { draggingRow, hoveredRow } = table.getState();
              if (hoveredRow && draggingRow) {
                tasks.splice(hoveredRow.index, 0, tasks.splice(draggingRow.index, 1)[0]);
                setTasks([...tasks]);
                const updatedTasks = tasks.map((tsk, index) => {
                  return {
                    ...tsk,
                    taskAdminGuid: tsk.guid,
                    sortableValue: index
                  }
                });
                setTasks(updatedTasks);
                put("/api/TaskAdmin/sortTaskAdmin", updatedTasks)
                  .then(async (res) => {
                    if (res?.success === true) {
                      const TasksAdminRes = await get('/api/TaskAdmin/GetAll');
                      setTasks(TasksAdminRes?.data);
                      setColor("info");
                      setSeverity("success");
                      setAlertMessage("Updated Sorting Successfully");
                      setAlert(true);
                    }
                  })
              }
            }
          })}
          renderRowActionMenuItems={({ row, closeMenu }) => [
            <MenuItem
              key={0}
              onClick={async () => {
                await closeMenu();
                view(row.original);
              }}
              sx={{ m: 0 }}
            >
              <ListItemIcon>
                <Visibility sx={{ color: 'green' }} />
              </ListItemIcon>
              View Task
            </MenuItem>,
            <MenuItem
              key={1}
              onClick={async () => {
                await closeMenu();
                edit(row.original);
              }}
              sx={{ m: 0 }}
              hidden={!myPermissions.some(i => i.name === "UpdateTaskAdmin")}
            >
              <ListItemIcon>
                <Edit sx={{ color: 'blue' }} />
              </ListItemIcon>
              Edit Task
            </MenuItem>,
            <MenuItem
              key={2}
              onClick={async () => {
                await closeMenu();
                changeActiveStatus(row.original);
              }}
              sx={{ m: 0 }}
              hidden={!myPermissions.some(i => i.name === "UpdateTaskAdmin")}
            >
              <ListItemIcon>
                <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
              </ListItemIcon>
              Change Status
            </MenuItem>
          ]}
        />}

      {createShow &&
        <TaskSettingsCreate
          show={createShow}
          setShow={setCreateShow}
          tasks={tasks}
          setTasks={setTasks}
        />
      }

      {viewShow &&
        <TaskSettingsView
          show={viewShow}
          setShow={setViewShow}
          data={task}
        />
      }

      {editShow &&
        <TaskSettingsEdit
          show={editShow}
          setShow={setEditShow}
          task={task}
          tasks={tasks}
          setTasks={setTasks}
        />
      }

      <Modal
        size="sm"
        show={confirmationModalOpen}
        className="my-5 py-5"
        backdrop='static'
        style={{ zIndex: '1201' }}
      >

        <Modal.Body className="text-center">
          <Typography variant="h6">Are you sure to {task?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
          <CheckCircle
            sx={{ color: task?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
          />
        </Modal.Body>

        <Modal.Footer className="border-top-0 center mt-0 pt-0">
          <Button
            variant="secondary"
            style={{ width: '100px' }}
            onClick={() => setConfirmationModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            style={{ width: '100px' }}
            onClick={() => handleChangeActiveStatus()}
          >
            Yes
          </Button>
        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default TasksSettings;

const ExpandedComponent = ({ data }) => (
  <pre>
    <table className="table borderless">
      <tbody>
        <tr className='row'>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Code</b>
          </td>
          <td className='col-3'>{data.code}</td>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Estimated Effort Hours</b>
          </td>
          <td className='col-3'>{data.estimatedEffortHrs}</td>
        </tr>
        <tr className='row'>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Parent Task</b>
          </td>
          <td className='col-3'>{data?.parentTask && (data?.parentTask?.code + " " + data?.parentTask?.taskName)}</td>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Task Owner Role</b>
          </td>
          <td className='col-3'>{data?.taskOwnerRole?.name}</td>
        </tr>
        <tr className='row'>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Mandatory Project Types</b>
          </td>
          <td className="col-9">
            <ul>
              {data?.projectTaskTaggings?.map(pt => <li>{pt?.projectType?.type}</li>)}
            </ul>
          </td>
        </tr>
        <tr className='row'>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Created At</b>
          </td>
          <td className='col-3'>{data.createdAt && <Moment format="DD MMM YYYY H:mm:ss">{data.createdAt}</Moment>}</td>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Created By</b>
          </td>
          <td className='col-3'>{data.createdByUser?.name}</td>
        </tr>
        <tr className='row'>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Updated At</b>
          </td>
          <td className='col-3'>{data.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{data.updatedAt}</Moment>}</td>
          <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
            <b>Updated By</b>
          </td>
          <td className='col-3'>{data.updatedByUser?.name}</td>
        </tr>
      </tbody>
    </table>
  </pre >
);