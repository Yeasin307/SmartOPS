import { useMemo, useState, useEffect, useRef } from "react";
import CircularProgress from '@mui/joy/CircularProgress';
import { Typography, Box, Button, MenuItem, IconButton, Menu } from "@mui/material";
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import PopupState, { bindTrigger, bindMenu } from 'material-ui-popup-state';
import dayjs from 'dayjs';
import moment from 'moment';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { Link } from 'react-router-dom';
import { useParams } from "react-router-dom";
import MaterialReactTable from 'material-react-table';
import { toast } from "react-toastify";
import { Modal } from "react-bootstrap";
import "react-confirm-alert/src/react-confirm-alert.css";
import "react-datepicker/dist/react-datepicker.css";
import "tippy.js/dist/tippy.css";
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { get, put } from "../../utils/httpHelper";
import TaskCreate from "../task/TaskCreate";
import ProjectIntegrations from "./ProjectIntegrations";
import ProjectTeam from "./ProjectTeam";
import TaskNotes from "./TaskNotes";
import ProjectHardware from "./ProjectHardware";
import ProjectEdit from "./ProjectEdit";
import ProjectStageUpdate from "./ProjectStageUpdate";
import TaskEdit from "../task/TaskEdit";
import TaskCancel from "../task/TaskCancel";
import loadingImg from "../../assets/images/ajux-loader.gif";
import ProjectDefaultSettings from "./ProjectDefaultSettings";
import ProjectHistory from "./ProjectHistory";
import SharepointLink from "./artifacts/SharepointLink";
import ProjectStakeholders from "./ProjectStakeholders";
import ProjectResume from "./ProjectResume";
import SubTask from "../task/SubTask";
import ProjectContacts from "./ProjectContacts";
import useAuth from "../../hooks/useAuth";
import Sla from "./sla/Sla";
import ProjectMilestone from "./ProjectMilestone";
import MIcon from "../../assets/images/circled-m.svg";
import getProject from "../../assets/data/project/project.json";
import getProjectTasks from "../../assets/data/project/tasks-by-project.json";
import getUsers from "../../assets/data/users/users.json";

const ProjectDetails = () => {
  const { guid } = useParams();
  const { myPermissions } = useAuth();
  const windowWidth = useRef(window.innerWidth);
  const [project, setProject] = useState({});
  const [users, setUsers] = useState([]);

  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [viewStatus, setViewStatus] = useState('All');
  const [tasksCount, setTasksCount] = useState({});
  const [task, setTask] = useState({});
  const [subTasks, setSubTasks] = useState([]);

  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [showProjectEditModal, setShowProjectEditModal] = useState(false);
  const [showResumeForm, setShowResumeForm] = useState(false);

  const [tab, setTab] = useState("");
  const [modalSize, setModalSize] = useState("xl");
  const [featuresMenu, setFeaturesMenu] = useState("hardware");
  const [disabled, setDisabled] = useState(false);
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [errors, setErrors] = useState({});
  const queryParams = new URLSearchParams(window.location.search);
  const notifyError = (message) => toast.error(message);
  const notifySuccess = (message) => toast.success(message);

  const [propSignDate, setPropSignDate] = useState(null);
  const [projectStart, setProjectStart] = useState(null);
  const [constructionStart, setConstructionStart] = useState(null);
  const [firstOccupancy, setFirstOccupancy] = useState(null);
  const [finalOccupancy, setFinalOccupancy] = useState(null);

  // For Not Required Task , Settings Icon Modal
  const [notRequiredTask, setNotRequiredTask] = useState({});
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showDefSet, setShowDefSet] = useState(false);

  const [link, setLink] = useState("");
  const [showTask, setShowTask] = useState(false);
  const [showSubTask, setShowSubTask] = useState(false);
  const [showHist, setShowHist] = useState(false);
  const [historyFilterData, setHistoryFilterData] = useState("");
  const [missingDetails, setMissingDetails] = useState(false);
  const [showStageUpdate, setShowStageUpdate] = useState(false);

  // Update Milestone Date
  const [dateType, setDateType] = useState("");
  const [dateValue, setDateValue] = useState("");
  const [notRequiredTaskFlag, setNotRequiredTaskFlag] = useState(false);

  const disabledStatus = ['Declined', 'On_Hold', 'Service_Canceled'];

  useEffect(() => {
    let projectTimer, tasksTimer;
    (async () => {
      showLoader();
      setLoadingTasks(true);

      // const projectRes = await get(`/api/Project/${guid}`);
      setProject(getProject.data);
      setPropSignDate(getProject.data?.projectInformation?.propSignDate);
      setProjectStart(getProject.data?.projectInformation?.projectStartDate);
      setConstructionStart(getProject.data?.projectInformation?.constructionStartDate);
      setFirstOccupancy(getProject.data?.projectInformation?.firstOccupancyDate);
      setFinalOccupancy(getProject.data?.projectInformation?.finalOccupancyDate);
      setLink(getProject.data?.sharepointLink);

      setMissingDetails(!getProject.data?.telco || !getProject.data?.projectInformation?.propSignDate || getProject.data?.projectInformation?.defaultFirstOccupancy);
      setDisabled(disabledStatus.includes(getProject.data?.stage));

      projectTimer = setTimeout(() => {
        hideLoader();
      }, 2000);

      document.title = `[${getProject.data?.projectNumber}] ${getProject.data?.communityName}`;

      if (queryParams.get('__ref_task') !== null) {
        const taskGuid = queryParams.get('__ref_task');
        if (queryParams.get('task_type') === 'SUBTASK') {
          // const { data: { data: getTask } } = await get(`/api/Task/${taskGuid}`);
          // const { data: { data: getSubTasks } } = await get(`/api/Task/${getTask?.rootTask?.guid}`);
          const taskRes = await get(`/api/Task/${taskGuid}`);
          const subTasksRes = await get(`/api/Task/${taskRes?.data?.rootTask?.guid}`);
          setTask({
            guid: taskGuid,
            rootTask: taskRes?.data?.rootTask,
          });
          setSubTasks(subTasksRes?.data?.subTasks);
          setShowSubTask(true);
        }
        else {
          setTask({ guid: taskGuid });
          setShowTask(true);
        }
      }

      if (window.location.href.split("#")[1]) {
        setTab(window.location.href.split("#")[1]);
      } else {
        setTab("tasks");
      }

      // const projectTasksRes = await get(`/api/Task/GetProjectTasks/${guid}`);
      setTasks(getProjectTasks.data);
      tasksTimer = setTimeout(() => {
        setLoadingTasks(false);
      }, 3000);

      // const usersRes = await get("/api/Users/GetAll");
      setUsers(getUsers.data);
    })();

    return () => {
      clearTimeout(projectTimer);
      clearTimeout(tasksTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guid]);

  const openSubTaskEditModal = (data) => {
    setTask(data);
    setShowSubTask(true);
  };

  useMemo(() => {
    switch (viewStatus) {
      case 'All':
        setFilteredTasks(tasks?.filter(task => task.status !== 'NOT_REQUIRED'))
        break;
      case 'Not_Required':
        setFilteredTasks(tasks?.filter(task => task.status === 'NOT_REQUIRED'))
        break;
      case 'In_Progress':
        setFilteredTasks(tasks?.filter(task => task.status === 'IN_PROGRESS' || (task.status !== 'NOT_REQUIRED' && task.progress > 0 && task.progress < 100)))
        break;
      case 'Not_Started':
        setFilteredTasks(tasks?.filter(task => task.status === 'NOT_STARTED'))
        break;
      case 'Overdue':
        setFilteredTasks(tasks?.filter(task => task.status !== 'NOT_REQUIRED' && task.status !== 'COMPLETED' && (moment().isAfter(task.dueDate, 'day') && moment().isSameOrBefore(task.deadline, 'day'))))
        break;
      case 'Critically_Overdue':
        setFilteredTasks(tasks?.filter(task => task.status !== 'NOT_REQUIRED' && task.status !== 'COMPLETED' && (moment().isSameOrAfter(task.deadline, 'day'))))
        break;
      case 'Completed':
        setFilteredTasks(tasks?.filter(task => task.status === 'COMPLETED'))
        break;
      case 'Not_Assigned':
        setFilteredTasks(tasks?.filter(task => !task.assignedUser && task.status !== 'NOT_REQUIRED'))
        break;
      default:
        setFilteredTasks(tasks)
    }
  }, [tasks, viewStatus])

  useMemo(() => {
    setTasksCount({
      All: tasks?.filter(task => task.status !== 'NOT_REQUIRED').length,
      Not_Required: tasks?.filter(task => task.status === 'NOT_REQUIRED').length,
      In_Progress: tasks?.filter(task => task.status === 'IN_PROGRESS' || (task.status !== 'NOT_REQUIRED' && task.progress > 0 && task.progress < 100)).length,
      Not_Started: tasks?.filter(task => task.status === 'NOT_STARTED').length,
      Overdue: tasks?.filter(task => task.status !== 'NOT_REQUIRED' && task.status !== 'COMPLETED' && (moment().isAfter(task.dueDate, 'day') && moment().isSameOrBefore(task.deadline, 'day'))).length,
      Critically_Overdue: tasks?.filter(task => task.status !== 'NOT_REQUIRED' && task.status !== 'COMPLETED' && (moment().isSameOrAfter(task.deadline, 'day'))).length,
      Completed: tasks?.filter(task => task.status === 'COMPLETED').length,
      Not_Assigned: tasks?.filter(task => !task.assignedUser && task.status !== 'NOT_REQUIRED').length
    })
  }, [tasks])

  const openTaskEditModal = (data) => {
    setTask(data);
    setShowTask(true);
  };

  // Update Project
  const updateProject = async (path, value, comments = "") => {
    try {
      const res = await put(`/api/Project/${guid}/Update`,
        [
          {
            path,
            value,
            comments
          }
        ]);
      if (res?.success === true) {
        setErrors({});
        notifySuccess("Updated Successfully");
      }
    }
    catch (error) {
      setErrors(error?.response?.data?.errors);
      error?.response?.data?.message && notifyError(error.response.data.message);
      error?.response?.data?.errors?.PropSignDate && notifyError(error.response.data.errors.PropSignDate[0]);
      error?.response?.data?.errors?.ConstructionStartDate && notifyError(error.response.data.errors.ConstructionStartDate[0]);
    }
    finally {
      const projectRes = await get(`/api/Project/${guid}`);
      setProject(projectRes?.data);
      setPropSignDate(projectRes?.data?.projectInformation?.propSignDate);
      setProjectStart(projectRes?.data?.projectInformation?.projectStartDate);
      setConstructionStart(projectRes?.data?.projectInformation?.constructionStartDate);
      setFirstOccupancy(projectRes?.data?.projectInformation?.firstOccupancyDate);
      setFinalOccupancy(projectRes?.data?.projectInformation?.finalOccupancyDate);
      setLink(projectRes?.data?.sharepointLink);
      setMissingDetails(!projectRes?.data?.telco || !projectRes?.data?.projectInformation?.propSignDate || projectRes?.data?.projectInformation?.defaultFirstOccupancy || projectRes?.data?.projectInformation?.defaultFinalOccupancy);
      const tasksRes = await get(`/api/Task/GetProjectTasks/${guid}`);
      setTasks(tasksRes?.data);
    }
  };

  const cancelUpdate = () => {
    if (dateType === "PROPOSAL_SIGN_DATE") {
      setPropSignDate(project?.projectInformation?.propSignDate);
    }
    else if (dateType === "PROJECT_START_DATE") {
      setProjectStart(project?.projectInformation?.projectStartDate);
    }
    else if (dateType === "CONSTRUCTION_START_DATE") {
      setConstructionStart(project?.projectInformation?.constructionStartDate);
    }
    else if (dateType === "FIRST_OCCUPANCY_DATE") {
      setFirstOccupancy(project?.projectInformation?.firstOccupancyDate);
    }
    else if (dateType === "FINAL_OCCUPANCY_DATE") {
      setFinalOccupancy(project?.projectInformation?.finalOccupancyDate);
    }
  }

  const [showNote, setShowNote] = useState(false);
  const [notes, setNotes] = useState("");
  const openNotes = (data) => {
    setNotes(data);
    setShowNote(!showNote);
  };

  const [quickLoader, setQuickLoader] = useState(false);
  const updateTask = async (taskGuid, close) => {
    setQuickLoader(true);
    try {
      const updatedTaskRes = await put(`/api/Task/${taskGuid}/Update`,
        {
          path: "STATUS",
          value: "COMPLETED",
          comment: ""
        });
      if (updatedTaskRes?.success === true) {
        const tasksRes = await get(`/api/Task/GetProjectTasks/${guid}`);
        setTasks(tasksRes?.data);
        setQuickLoader(false);
        close();
      }
    } catch (error) {
      notifyError(error?.response?.data?.message);
      setQuickLoader(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'taskNumber',
        header: 'TASK NO',
        Cell: ({ row }) => (
          <span>
            {row?.original?.parentTask ?
              row?.original?.parentTask?.status !== "COMPLETED" ?
                <i
                  className="fas fa-exclamation text-danger"
                  style={{ cursor: 'pointer' }}
                  title={row?.original?.parentTask?.assignedUser ?
                    'Pre-requisite task - [ ' + row?.original?.parentTask?.taskName + ' ] needs to be completed by - ' + row?.original?.parentTask?.assignedUser?.name
                    :
                    'Pre-requisite task - [ ' + row?.original?.parentTask?.taskName + ' ] needs to be completed'
                  }
                />
                :
                <i
                  className="fas fa-exclamation text-success"
                  style={{ cursor: 'pointer' }}
                  title={'Pre-requisite task - [ ' + row?.original?.parentTask?.taskName + ' ] is complete.'}
                />
              : ""}
            &nbsp;
            {row?.original?.subTasks?.length > 0 ?
              <i className="fas fa-arrow-down text-primary" />
              : null}
            &nbsp;
            {row?.original?.commentCount ?
              <i className="fas fa-comment-dots text-success" />
              : null}
            &nbsp;
            {(!row?.original?.rootTask && !row?.original?.taskAdminGuid) ?
              <img src={MIcon} alt="M" width='16px' height='16px' />
              : null}
            &nbsp;
            {row.original.taskNumber}
          </span>
        )
      },
      {
        accessorKey: 'taskName',
        header: 'TASK NAME',
        size: '300',
        Cell: ({ cell, row, table }) => (
          <Link onClick={() => {
            table.resetExpanded();
            openTaskEditModal(row.original);
          }}>
            {cell.getValue()}
          </Link>
        )
      },
      {
        accessorKey: 'dueDate',
        header: 'DUE DATE',
        Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
      },
      {
        accessorKey: 'deadline',
        header: 'DEADLINE',
        Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
      },
      {
        accessorKey: 'assignedUser.name',
        header: 'ASSIGNED TO'
      },
      {
        accessorKey: 'progress',
        header: 'PROGRESS',
        Cell: ({ cell }) => (
          <Box sx={{ position: "relative", display: "inline-flex" }}>
            <CircularProgress
              determinate
              thickness={3.6}
              color="success"
              value={cell.getValue()}
            />
            <Box
              sx={{
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                position: "absolute",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Typography variant="caption" component="div" color="text.secondary">
                {`${Math.round(cell.getValue())}%`}
              </Typography>
            </Box>
          </Box>
        )
      },
      {
        accessorKey: 'guid',
        header: 'Actions',
        enableSorting: false,
        enableColumnFilter: false,
        enableColumnActions: false,
        enableColumnDragging: false,
        Cell: ({ row }) => (
          <div className="d-flex justify-content-evenly align-items-center">
            <i
              style={{ cursor: "pointer", paddingRight: '8px' }}
              className="fas fa-question"
              onClick={() => openNotes(row.original.taskDescription ? row.original.taskDescription : 'There is no description for this task.')}
            />
            <PopupState variant="popover" popupId={row.original.guid}>
              {(popupState) => (
                <div>
                  {viewStatus !== "Not_Required" &&
                    <IconButton
                      {...bindTrigger(popupState)}
                      variant="contained"
                      disabled={disabled}
                    >
                      <MoreHorizIcon />
                    </IconButton>
                  }
                  <Menu
                    {...bindMenu(popupState)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                  >
                    <MenuItem
                      sx={{
                        mt: "-8px",
                        fontSize: '16px',
                        color: 'green',
                        border: '1px solid green',
                        borderRadius: '4px 4px 0px 0px',
                        display: row.original.status === "COMPLETED" ? null : "none",
                        "&:hover": {
                          color: 'white',
                          backgroundColor: 'green'
                        }
                      }}
                      onClick={popupState.close}
                    >
                      Completed
                    </MenuItem>
                    <MenuItem
                      sx={{
                        mt: "-8px",
                        fontSize: '16px',
                        color: 'green',
                        border: '1px solid green',
                        borderRadius: '4px 4px 0px 0px',
                        display: row.original.status === "COMPLETED" ? "none" : null,
                        "&:hover": {
                          color: 'white',
                          backgroundColor: 'green'
                        }
                      }}
                      onClick={() => updateTask(row.original.guid, popupState.close)}
                    >
                      {quickLoader ? "Updating..." : "Quick Complete"}
                    </MenuItem>
                    <MenuItem
                      sx={{
                        mb: "-8px",
                        fontSize: '16px',
                        color: 'red',
                        border: '1px solid red',
                        borderRadius: '0px 0px 4px 4px',
                        borderTop: 'none',
                        "&:hover": {
                          color: 'white',
                          backgroundColor: 'red'
                        }
                      }}
                      onClick={async () => {
                        await popupState.close();
                        setNotRequiredTask(row.original);
                        setNotRequiredTaskFlag(true);
                        setShowNoteModal(true);
                      }}
                    >
                      Not Required
                    </MenuItem>
                  </Menu>
                </div>
              )}
            </PopupState>
          </div>
        )
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ], [disabled, quickLoader, viewStatus]);

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div>

      {loader}

      {showProjectEditModal &&
        <ProjectEdit
          showProjectEditModal={showProjectEditModal}
          setShowProjectEditModal={setShowProjectEditModal}
          project={project}
          setProject={setProject}
        />
      }

      {showHist &&
        <ProjectHistory
          showHist={showHist}
          setShowHist={setShowHist}
          project={project}
          historyFilterData={historyFilterData}
        />}

      <ProjectDefaultSettings
        showDefSet={showDefSet}
        setShowDefSet={setShowDefSet}
        project={project}
      />

      <TaskNotes
        showNote={showNote}
        setShowNote={setShowNote}
        notes={notes}
      />

      <ProjectStageUpdate
        show={showStageUpdate}
        setShow={setShowStageUpdate}
        project={project}
        setProject={setProject}
        setDisabled={setDisabled}
      />

      <ProjectResume
        show={showResumeForm}
        setShow={setShowResumeForm}
        project={project}
        setProject={setProject}
        setDisabled={setDisabled}
      />

      <TaskCancel
        show={showNoteModal}
        setShow={setShowNoteModal}
        task={notRequiredTask}
        setTasks={setTasks}
        updateProject={(notes) => updateProject(dateType, dateValue, notes)}
        cancelUpdate={cancelUpdate}
        notRequiredTaskFlag={notRequiredTaskFlag}
        setNotRequiredTaskFlag={setNotRequiredTaskFlag}
      />

      <section className="content">
        <div className="container-fluid">
          <div className="row">

            <div
              className="notification-top-bar"
              hidden={!missingDetails}
            >
              <p>A few crucial data are not present. Please update.</p>
            </div>

            <div
              className="notification-top-bar text-primary"
              style={{ background: 'white' }}
              hidden={!disabled}
            >
              <p>
                PROJECT STATUS <span className="text-danger">{project.stage?.toUpperCase().replace("_", " ")}</span>. CHANGES OR MODIFICATIONS ON THIS PROJECT HAVE BEEN DISABLED.
              </p>
            </div>

            <div className="col-md-3 project-screen-left">
              <div className="card card-primary card-outline">
                <div
                  className="card-body box-profile"
                  style={{ pointerEvents: disabled ? "none" : null }}
                >

                  <div className="row">

                    <div className="col-4">
                      <Button
                        id="basic-button"
                        size="small"
                        className="float-left"
                        aria-controls={open ? 'basic-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                        color={(project.stage === "Unknown" || project.stage === "Not_Started") ? "inherit" : (project.stage === "In_Service" || project.stage === "Active_Occupancy") ? "success" : disabled ? "error" : project.stage === "Design" ? "warning" : "primary"}
                        variant="contained"
                        sx={{ pointerEvents: 'initial', fontSize: '8px', height: '20px' }}
                        onClick={handleClick}
                      >
                        {project?.stage?.replace("_", " ")}
                        <KeyboardArrowDownIcon
                          sx={{ fontSize: '10px', height: '20px', color: 'amber' }}
                        />
                      </Button>
                      <Menu
                        id="basic-menu"
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleClose}
                        MenuListProps={{ 'aria-labelledby': 'basic-button' }}
                      >
                        <MenuItem
                          sx={{ fontSize: '10px' }}
                          onClick={async () => {
                            await handleClose();
                            disabled ? setShowResumeForm(true) : setShowStageUpdate(true);
                          }}
                        >
                          UPDATE STATUS
                        </MenuItem>
                        <MenuItem
                          sx={{ fontSize: '10px' }}
                          onClick={async () => {
                            await handleClose();
                            setHistoryFilterData('PROJECT_STATUS_CHANGED');
                            setShowHist(true);
                          }}
                        >
                          VIEW CHANGE HISTORY
                        </MenuItem>
                      </Menu>
                    </div>

                    <div className="col-4 offset-4">
                      <Button
                        size="small"
                        color={project?.activeSla ? "success" : "inherit"}
                        variant="contained"
                        className="float-right"
                        sx={{ pointerEvents: 'none', fontSize: '8px', height: '20px' }}
                      >
                        {project?.activeSla ? "Active SLA" : "No Active SLA"}
                      </Button>
                    </div>
                  </div>

                  <h3 className="profile-username text-center pt-2">{project.communityName}</h3>

                  <ul className="list-group list-group-unbordered mb-3">

                    <li className="list-group-item">
                      <b className="pr-1">Project Number</b>
                      <span className="float-right">{project.projectNumber}</span>
                    </li>

                    <li className="list-group-item">
                      <b className="pr-1">Project Type</b>
                      <span className="float-right">{project?.projectType?.type}</span>
                    </li>

                    <li className="list-group-item">
                      <b className="pr-1">Developer</b>
                      <span className="float-right">{project?.developer?.name}</span>
                    </li>

                    <li className="list-group-item">
                      <b className="pr-1">Client</b>
                      <span className="float-right">{project?.client?.name}</span>
                    </li>

                    <li className="list-group-item">
                      <b className="pr-1">Telco</b>
                      {project.telco?.name ?
                        <span className="float-right">{project?.telco?.name}</span>
                        :
                        <span className="float-right text-danger">
                          <i title='Missing Telco' className="fas fa-question"></i>
                        </span>
                      }
                    </li>

                    <li className="list-group-item">

                      <div className="col-12 px-0">
                        <b className="pr-1">Total Towers</b>
                        {project?.projectInformation?.totalTowers === null ?
                          <span className="float-right text-danger">
                            <i title='Missing Towers' className="fas fa-question"></i>
                          </span>
                          :
                          <span className="float-right">{project?.projectInformation?.totalTowers}</span>
                        }
                      </div>

                      <div className="col-12 px-0">
                        <b className="pr-1">Total Units</b>
                        {project?.projectInformation?.totalUnits === null ?
                          <span className="float-right text-danger">
                            <i title='Missing Units' className="fas fa-question"></i>
                          </span>
                          :
                          <span className="float-right">{project?.projectInformation?.totalUnits}</span>
                        }
                      </div>

                      <div className="col-12 px-0">
                        <b className="pr-1">Billable Units</b>
                        {project?.projectInformation?.billableUnits === null ?
                          <span className="float-right text-danger">
                            <i title='Missing Billable Units' className="fas fa-question"></i>
                          </span>
                          :
                          <span className="float-right">{project?.projectInformation?.billableUnits}</span>
                        }
                      </div>

                      <div className="col-12 px-0">
                        <b className="pr-1">Address</b>
                        <span className="float-right">{project?.address?.fullAddress}</span>
                      </div>

                      <div className="col-12 px-0 mt-1">
                        <button
                          disabled={disabled}
                          className="btn btn-flat btn-xs btn-primary float-right"
                          onClick={() => setShowProjectEditModal(true)}
                          hidden={!myPermissions.some(i => i.name === "UpdateProjectDetails")}
                        >
                          UPDATE
                        </button>
                      </div>

                    </li>

                  </ul>
                </div>
              </div>

              <div
                className="card card-primary"
                style={{ pointerEvents: disabled ? "none" : null }}
              >
                <div className="card-body">
                  <strong>
                    <i className="fas fa-calendar mr-1" /> Milestone Dates
                  </strong>

                  <ul
                    className="list-group list-group-unbordered mb-3"
                    style={{ fontSize: '.85rem' }}
                  >

                    <li className="list-group-item">
                      <span>Project Creation Date:</span>
                      <span className="float-right pr-5">{project.createdAt && dayjs(project.createdAt).format('DD MMM YYYY')}</span>
                    </li>

                    <li className="list-group-item">
                      <ProjectMilestone
                        date={propSignDate}
                        setShowHist={setShowHist}
                        historyFilterData='DATE UPDATE: PROPOSAL_SIGN_DATE'
                        setHistoryFilterData={setHistoryFilterData}
                        deleteMilestoneDate={() => updateProject("PROPOSAL_SIGN_DATE", "")}
                      />
                      {propSignDate ?
                        (<span>Proposal Signed:</span>) :
                        (<span className="text-danger" title="Data Not Available">Proposal Signed:</span>)
                      }

                      <span className="float-right datepicker-borderless pr-4">
                        <DesktopDatePicker
                          format='DD MMM YYYY'
                          value={dayjs(propSignDate)}
                          disabled={!myPermissions.some(i => i.name === "UpdateProjectMilestoneDates")}
                          onChange={(value) => {
                            setDateType("PROPOSAL_SIGN_DATE");
                            setDateValue(dayjs(value).format("YYYY-MM-DD"));
                            setPropSignDate(dayjs(value).format("YYYY-MM-DD"));
                            setShowNoteModal(true);
                          }}
                        />
                        <span className='font-italic text-danger small'>{errors?.PropSignDate}</span>
                      </span>
                      <br />
                      <em className="float-left text-secondary">{project?.projectInformation?.lastModifiedHistory?.propSignDate ? `Last modified on ${dayjs(project?.projectInformation?.lastModifiedHistory?.propSignDate).format("DD-MMM-YYYY")}` : "Not updated"}</em>
                    </li>

                    <li className="list-group-item">
                      <ProjectMilestone
                        setShowHist={setShowHist}
                        historyFilterData='DATE UPDATE: PROJECT_START_DATE'
                        setHistoryFilterData={setHistoryFilterData}
                      />
                      {projectStart ?
                        (<span>Project Start:</span>) :
                        (<span className="text-danger" title="Data Not Available">Project Start:</span>)
                      }

                      <span className="float-right datepicker-borderless pr-4">
                        <DesktopDatePicker
                          format='DD MMM YYYY'
                          value={dayjs(projectStart)}
                          disabled={!myPermissions.some(i => i.name === "UpdateProjectMilestoneDates")}
                          onChange={(value) => {
                            setDateType("PROJECT_START_DATE");
                            setDateValue(dayjs(value).format("YYYY-MM-DD"));
                            setProjectStart(dayjs(value).format("YYYY-MM-DD"));
                            setShowNoteModal(true);
                          }}
                        />
                        <span className='font-italic text-danger small'>{errors?.ProjectStartDate}</span>
                      </span>
                      <br />
                      <em className="float-left text-secondary">{project?.projectInformation?.lastModifiedHistory?.projectStartDate ? `Last modified on ${dayjs(project?.projectInformation?.lastModifiedHistory?.projectStartDate).format("DD-MMM-YYYY")}` : "Not updated"}</em>
                    </li>

                    <li className="list-group-item">
                      <ProjectMilestone
                        setShowHist={setShowHist}
                        historyFilterData='DATE UPDATE: CONSTRUCTION_START_DATE'
                        setHistoryFilterData={setHistoryFilterData}
                      />
                      {constructionStart ?
                        (<span>Construction Start:</span>) :
                        (<span className="text-danger" title="Data Not Available">Construction Start:</span>)
                      }

                      <span className="float-right datepicker-borderless pr-4">
                        <DesktopDatePicker
                          format='DD MMM YYYY'
                          value={dayjs(constructionStart)}
                          disabled={!myPermissions.some(i => i.name === "UpdateProjectMilestoneDates")}
                          onChange={(value) => {
                            setDateType("CONSTRUCTION_START_DATE");
                            setDateValue(dayjs(value).format("YYYY-MM-DD"));
                            setConstructionStart(dayjs(value).format("YYYY-MM-DD"));
                            setShowNoteModal(true);
                          }}
                        />
                        <span className='font-italic text-danger small'>{errors?.ConstructionStartDate}</span>
                      </span>
                      <br />
                      <em className="float-left text-secondary">{project?.projectInformation?.lastModifiedHistory?.constructionStartDate ? `Last modified on ${dayjs(project?.projectInformation?.lastModifiedHistory?.constructionStartDate).format("DD-MMM-YYYY")}` : "Not updated"}</em>
                    </li>

                    <li className="list-group-item">
                      <ProjectMilestone
                        setShowHist={setShowHist}
                        historyFilterData='DATE UPDATE: FIRST_OCCUPANCY_DATE'
                        setHistoryFilterData={setHistoryFilterData}
                      />
                      {(firstOccupancy && !project?.projectInformation?.defaultFirstOccupancy) ?
                        (<span>First Occupancy:</span>) :
                        (<span className="text-danger" title="Data Not Available">First Occupancy:</span>)
                      }

                      <span className="float-right datepicker-borderless pr-4">
                        <DesktopDatePicker
                          format='DD MMM YYYY'
                          value={dayjs(project?.projectInformation?.defaultFirstOccupancy ? null : firstOccupancy)}
                          disabled={!myPermissions.some(i => i.name === "UpdateProjectMilestoneDates")}
                          onChange={(value) => {
                            setDateType("FIRST_OCCUPANCY_DATE");
                            setDateValue(dayjs(value).format("YYYY-MM-DD"));
                            setFirstOccupancy(dayjs(value).format("YYYY-MM-DD"));
                            setShowNoteModal(true);
                          }}
                        />
                        <span className='font-italic text-danger small'>{errors?.FirstOccupancyDate}</span>
                      </span>
                      <br />
                      <em className="float-left text-secondary">{project?.projectInformation?.lastModifiedHistory?.firstOccupancyDate ? `Last modified on ${dayjs(project?.projectInformation?.lastModifiedHistory?.firstOccupancyDate).format("DD-MMM-YYYY")}` : "Not updated"}</em>
                    </li>

                    <li className="list-group-item">
                      <ProjectMilestone
                        date={finalOccupancy}
                        setShowHist={setShowHist}
                        historyFilterData='DATE UPDATE: FINAL_OCCUPANCY_DATE'
                        setHistoryFilterData={setHistoryFilterData}
                        deleteMilestoneDate={() => updateProject("FINAL_OCCUPANCY_DATE", "")}
                      />
                      {(finalOccupancy && !project?.projectInformation?.defaultFinalOccupancy) ?
                        (<span>Final Commissioning:</span>) :
                        (<span className="text-danger" title="Data Not Available">Final Commissioning:</span>)
                      }

                      <span className="float-right datepicker-borderless pr-4">
                        <DesktopDatePicker
                          format='DD MMM YYYY'
                          value={dayjs(project?.projectInformation?.defaultFinalOccupancy ? null : finalOccupancy)}
                          disabled={!myPermissions.some(i => i.name === "UpdateProjectMilestoneDates")}
                          onChange={(value) => {
                            setDateType("FINAL_OCCUPANCY_DATE");
                            setDateValue(dayjs(value).format("YYYY-MM-DD"));
                            setFinalOccupancy(dayjs(value).format("YYYY-MM-DD"));
                            setShowNoteModal(true);
                          }}
                        />
                        <span className='font-italic text-danger small'>{errors?.FinalOccupancyDate}</span>
                      </span>
                      <br />
                      <em className="float-left text-secondary">{project?.projectInformation?.lastModifiedHistory?.finalOccupancyDate ? `Last modified on ${dayjs(project?.projectInformation?.lastModifiedHistory?.finalOccupancyDate).format("DD-MMM-YYYY")}` : "Not updated"}</em>
                    </li>

                  </ul>
                </div>
              </div>

              {project.guid &&
                <div
                  className="card card-primary"
                  style={{ pointerEvents: disabled ? "none" : null }}
                >
                  <div className="card-body">
                    <ProjectStakeholders
                      projectGuid={guid}
                    />
                  </div>
                </div>
              }

            </div>

            <div className="col-md-9">
              <div className="card">

                <div className="card-header px-2 pt-2 pb-0">

                  <div className="col-md-10">
                  </div>

                  <ul className="nav nav-pills">

                    <li className="nav-item">
                      <a
                        href="#tasks"
                        className={tab === "tasks" ? "nav-link active" : "nav-link"}
                        onClick={() => setTab("tasks")}
                      >
                        Tasks
                      </a>
                    </li>

                    <li className="nav-item">
                      <a
                        href="#features"
                        className={tab === "features" ? "nav-link active" : "nav-link"}
                        onClick={() => setTab("features")}
                      >
                        Features
                      </a>
                    </li>

                    <li className="nav-item">
                      <a
                        href="#contacts"
                        className={tab === "contacts" ? "nav-link active" : "nav-link"}
                        onClick={() => setTab("contacts")}
                      >
                        Contacts
                      </a>
                    </li>

                    <li className="nav-item">
                      <a
                        href="#team"
                        className={tab === "team" ? "nav-link active" : "nav-link"}
                        onClick={() => setTab("team")}
                      >
                        Team
                      </a>
                    </li>

                    <li className="nav-item">
                      <a
                        href="#sla"
                        className={tab === "sla" ? "nav-link active" : "nav-link"}
                        onClick={() => setTab("sla")}
                      >
                        SLA
                      </a>
                    </li>

                    <li
                      className="nav-item"
                    >
                      <span className="nav-link">
                        {project?.sharepointLink !== undefined &&
                          <SharepointLink
                            project={project}
                            link={link}
                            setLink={setLink}
                            isDisabled={disabled}
                          />
                        }
                      </span>
                    </li>

                  </ul>

                </div>

                {tab === 'features' &&
                  <ul className="nav nav-pills p-2">
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`btn btn-sm py-0 ${featuresMenu === "hardware" ? "btn-warning" : "btn-outline-warning"} mr-2`}
                        onClick={() => setFeaturesMenu("hardware")}
                      >
                        <i className="fas fa-cog"></i> Hardware
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`btn btn-sm py-0 ${featuresMenu === "integrations" ? "btn-warning" : "btn-outline-warning"}`}
                        onClick={() => setFeaturesMenu("integrations")}
                      >
                        <i className="fas fa-tape"></i> Integrations
                      </button>
                    </li>
                  </ul>}

                <div
                  className="card-body p-2"
                  style={{ height: '860px', overflowY: 'auto' }}
                >
                  <div className="tab-content">

                    <div className={tab === "tasks" ? "active tab-pane" : "tab-pane"}>

                      <Modal
                        size={modalSize}
                        show={modalIsOpen}
                        onHide={() => setModalIsOpen(false)}
                        backdrop="static"
                        className="pt-5 pb-2"
                        style={{ zIndex: '1201' }}
                      >
                        <Modal.Header closeButton >CREATE TASK</Modal.Header>
                        <Modal.Body>
                          <TaskCreate
                            projectGuid={guid}
                            filteredTasks={filteredTasks}
                            setFilteredTasks={setFilteredTasks}
                            setModalIsOpen={setModalIsOpen}
                          />
                        </Modal.Body>
                      </Modal>

                      {showTask &&
                        <TaskEdit
                          projectGuid={guid}
                          show={showTask}
                          setShow={setShowTask}
                          tasks={tasks}
                          setTasks={setTasks}
                          content={task}
                          needle="project"
                        />}

                      {showSubTask &&
                        <TaskEdit
                          projectGuid={guid}
                          show={showSubTask}
                          setShow={setShowSubTask}
                          setTasks={setTasks}
                          setSubTasks={setSubTasks}
                          siblingTasks={subTasks.filter(subTask => subTask.guid !== task.guid)}
                          content={task}
                          parentTaskGuid={task?.rootTask?.guid}
                          mainTask={task?.rootTask}
                          needle="subtask"
                          openSubTaskEditModal={openSubTaskEditModal}
                        />}

                      <div className="row">

                        <div
                          onClick={() => { setViewStatus('All') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'All' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          ACTIVE ({tasksCount.All})
                        </div>

                        <div
                          onClick={() => { setViewStatus('In_Progress') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'In_Progress' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          IN PROGRESS ({tasksCount.In_Progress})
                        </div>

                        <div
                          onClick={() => { setViewStatus('Completed') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'Completed' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          COMPLETED ({tasksCount.Completed})
                        </div>

                        <div
                          onClick={() => { setViewStatus('Overdue') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'Overdue' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          OVERDUE ({tasksCount.Overdue})
                        </div>

                        <div
                          onClick={() => { setViewStatus('Critically_Overdue') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'Critically_Overdue' ? "btn-danger" : "btn-default text-danger"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          CRITICALLY OVERDUE ({tasksCount.Critically_Overdue})
                        </div>

                        <div
                          onClick={() => { setViewStatus('Not_Started') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'Not_Started' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          NOT STARTED ({tasksCount.Not_Started})
                        </div>

                        <div
                          onClick={() => { setViewStatus('Not_Assigned') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'Not_Assigned' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          NOT ASSIGNED ({tasksCount.Not_Assigned})
                        </div>

                        <div
                          onClick={() => { setViewStatus('Not_Required') }}
                          className={`col btn btn-xl btn-flat ${viewStatus === 'Not_Required' ? "btn-success" : "btn-default text-info"}`}
                          style={{ cursor: 'pointer', fontSize: '12px' }}
                        >
                          NOT REQUIRED ({tasksCount.Not_Required})
                        </div>

                      </div>

                      <hr />

                      <div className="row">

                        <div className="col-6">
                          <button
                            onClick={() => {
                              setModalSize("lg");
                              setModalIsOpen(true);
                            }}
                            className="btn btn-sm btn-primary"
                            hidden={!myPermissions.some(i => i.name === "CreateTask") || disabled}
                          >
                            <i className="fas fa fa-plus" /> CREATE TASK
                          </button>
                        </div>

                        <div className="col-6">
                          <span className="float-right pr-3">
                            <i
                              className="fas fa-cog"
                              style={{ cursor: 'pointer' }}
                              onClick={() => setShowDefSet(true)}
                            />
                            &emsp;
                            <i
                              className="fas fa-history text-warning"
                              style={{ cursor: 'pointer' }}
                              onClick={() => {
                                setHistoryFilterData("");
                                setShowHist(true);
                              }}
                            />
                          </span>
                        </div>

                      </div>

                      <br />

                      {loadingTasks ?
                        <img
                          src={loadingImg}
                          className="center"
                          alt="loading"
                        />
                        : myPermissions.some(i => i.name === "ReadTask") &&
                        < MaterialReactTable
                          columns={columns}
                          data={filteredTasks}
                          enableColumnFilterModes
                          enableColumnOrdering
                          enablePinning
                          enableStickyHeader
                          enableStickyFooter
                          getRowId={(row) => row.guid}
                          enableColumnResizing
                          columnResizeMode="onChange"
                          defaultColumn={{
                            size: windowWidth.current < 1200 ? 80 : windowWidth.current < 1536 ? 100 : 120
                          }}
                          muiTableContainerProps={{ sx: { maxHeight: '600px' } }}
                          muiTablePaginationProps={{
                            rowsPerPageOptions: [10, 20, 50, 100]
                          }}
                          initialState={{
                            density: 'compact',
                            showColumnFilters: false,
                            pagination: { pageSize: 20, pageIndex: 0 },
                            sorting: [
                              { id: 'dueDate', desc: false }
                            ]
                          }}
                          renderDetailPanel={({ row }) => (
                            <div
                              className="border border-secondary rounded p-3 center"
                              style={{ width: '80%', pointerEvents: disabled ? "none" : null }}
                            >
                              <SubTask
                                task={row.original}
                                setTasks={setTasks}
                                projectGuid={guid}
                                users={users}
                              />
                            </div>
                          )}
                        />
                      }

                    </div>

                    <div
                      className={tab === "contacts" ? "active tab-pane" : "tab-pane"}
                      style={{ pointerEvents: disabled ? "none" : null }}
                    >
                      {tab === 'contacts' &&
                        <ProjectContacts
                          projectGuid={guid}
                        />}
                    </div>

                    <div className={tab === "features" ? "active tab-pane" : "tab-pane"}>
                      {tab === 'features' &&
                        <>
                          {featuresMenu === "hardware" ?
                            <ProjectHardware
                              projectGuid={guid}
                              disabled={disabled}
                            />
                            : featuresMenu === "integrations" ?
                              <ProjectIntegrations
                                projectGuid={guid}
                                disabled={disabled}
                              />
                              : null}
                        </>}
                    </div>

                    <div className={tab === "team" ? "active tab-pane" : "tab-pane"}>
                      <div className="row">
                        <div className="col-md-12" style={{ pointerEvents: disabled ? "none" : null }}>
                          {tab === 'team' &&
                            <ProjectTeam
                              projectGuid={guid}
                              setTasks={setTasks}
                            />}
                        </div>
                      </div>
                    </div>

                    <div className={tab === "sla" ? "active tab-pane" : "tab-pane"}>
                      <div className="row">
                        <div className="col-md-12" style={{ pointerEvents: disabled ? "none" : null }}>
                          {tab === 'sla' &&
                            <Sla
                              projectGuid={guid}
                              setProject={setProject}
                            />}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section >
    </div >
  );
};

export default ProjectDetails;