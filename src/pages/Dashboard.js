import { useEffect, useState } from "react";
import { Breadcrumbs, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import "react-confirm-alert/src/react-confirm-alert.css";
// import { get } from "../utils/httpHelper";
import DashboardTasks from "../components/dashboard/DashboardTasks";
import Notifications from "../components/dashboard/Notifications";
import TaskEdit from "./task/TaskEdit";
import ProjectCountCard from "../components/dashboard/ProjectCountCard";
import getDashboardTasks from "../assets/data/dashboard/dashboard-tasks.json";
import getUsers from "../assets/data/users/users.json";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [task, setTask] = useState({});
  const [projectGuid, setProjectGuid] = useState('');
  const [subTasks, setSubTasks] = useState([]);
  const [showTask, setShowTask] = useState(false);
  const [showSubTask, setShowSubTask] = useState(false);
  const [myTasksAPICall, setMyTasksAPICall] = useState(false);
  const [taskCardLoading, setTaskCardLoading] = useState(false);
  const [selectMyTask, setSelectMyTask] = useState({ label: "My Tasks", value: "true" });
  const [filterDate, setFilterDate] = useState({ label: "All Filter", value: "all" });

  // fetching state
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefetching, setIsRefetching] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  // table state
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState([
    { id: 'DueDate', desc: false }
  ]);
  const [pagination, setPagination] = useState({ pageSize: 20, pageIndex: 0 });
  const [density, setDensity] = useState('compact');

  // url
  const url = `/api/Task/GetAll?Start=${pagination.pageIndex * pagination.pageSize}&Size=${pagination.pageSize}${(globalFilter !== undefined && globalFilter !== '') ? `&GlobalFilter=${globalFilter.toLowerCase()}` : ''}${columnFilters.length > 0 ? `&Filters=${JSON.stringify(columnFilters)}` : ''}${sorting.length > 0 ? `&Sorting=${JSON.stringify(sorting)}` : ''}&CustomFilter=[{"Id":"MyTask","Value":"${selectMyTask.value}"},{"Id":"DueDateNext","Value":"${filterDate.value}"}]`

  useEffect(() => {
    document.title = "Dashboard";

    if (!tasks.length) {
      setIsLoading(true);
    } else {
      setIsRefetching(true);
    }

    if (!myTasksAPICall) {
      setTaskCardLoading(true);
    }

    let timer;

    (async () => {
      try {
        // const tasksRes = await get(url);
        // const usersRes = await get("/api/Users/GetAll");
        setTasks(getDashboardTasks.data);
        if (!myTasksAPICall) {
          setMyTasks(getDashboardTasks.data);
          setMyTasksAPICall(true);
          setTaskCardLoading(false);
        };
        setRowCount(getDashboardTasks.totalResults);
        setUsers(getUsers.data);
      } catch (error) {
        setIsError(true);
      }

      timer = setTimeout(() => {
        setIsError(false);
        setIsLoading(false);
        setIsRefetching(false);
      }, 3000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    columnFilters,
    globalFilter,
    pagination.pageIndex,
    pagination.pageSize,
    sorting,
    selectMyTask,
    filterDate
  ]);

  const openSubTaskEditModal = (data) => {
    setTask(data);
    setShowSubTask(true);
  };

  return (
    <div>
      <Breadcrumbs
        aria-label="breadcrumb"
        sx={{
          color: 'black',
          backgroundColor: '#d1e0e0',
          height: '36px',
          padding: '8px',
          position: 'sticky',
          top: '75px',
          zIndex: 5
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
          Dashboard
        </Typography>
      </Breadcrumbs>

      <div className="container-fluid mt-2">
        <div className="row">

          <div className="col-lg-9 col-md-9 col-sm-12">

            <ProjectCountCard
              myTasks={myTasks}
              taskCardLoading={taskCardLoading}
            />

            <DashboardTasks
              tasks={tasks}
              setTasks={setTasks}
              users={users}
              setTask={setTask}
              setShowTask={setShowTask}
              selectMyTask={selectMyTask}
              setSelectMyTask={setSelectMyTask}
              filterDate={filterDate}
              setFilterDate={setFilterDate}
              isError={isError}
              isLoading={isLoading}
              isRefetching={isRefetching}
              rowCount={rowCount}
              columnFilters={columnFilters}
              setColumnFilters={setColumnFilters}
              globalFilter={globalFilter}
              setGlobalFilter={setGlobalFilter}
              sorting={sorting}
              setSorting={setSorting}
              pagination={pagination}
              setPagination={setPagination}
              density={density}
              setDensity={setDensity}
              url={url}
            />
          </div>

          <div className="col-lg-3 col-md-3 col-sm-12">
            <Notifications
              setTask={setTask}
              setSubTasks={setSubTasks}
              setProjectGuid={setProjectGuid}
              setShowTask={setShowTask}
              setShowSubTask={setShowSubTask}
            />
          </div>

        </div>
      </div>

      {showTask &&
        <TaskEdit
          projectGuid={task?.project?.guid}
          show={showTask}
          setShow={setShowTask}
          tasks={tasks}
          setTasks={setTasks}
          content={task}
          dashboardUrl={url}
          needle='dashboard'
        />}

      {showSubTask &&
        <TaskEdit
          projectGuid={projectGuid}
          show={showSubTask}
          setShow={setShowSubTask}
          setTasks={setTasks}
          setSubTasks={setSubTasks}
          siblingTasks={subTasks.filter(subTask => subTask.guid !== task.guid)}
          content={task}
          parentTaskGuid={task?.rootTask?.guid}
          mainTask={task?.rootTask}
          urlForUpdateTasks={url}
          needle="subtask"
          openSubTaskEditModal={openSubTaskEditModal}
        />}

    </div>
  );
};

export default Dashboard;
