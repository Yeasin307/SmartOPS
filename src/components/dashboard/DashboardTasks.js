import { useMemo, useRef } from "react";
import MaterialReactTable from 'material-react-table';
import { Box, Typography } from "@mui/material";
import { CircularProgress, Tooltip } from '@mui/joy';
import dayjs from "dayjs";
import Select from "react-select";
import useAuth from "../../hooks/useAuth";
import SubTask from "../../pages/task/SubTask";
import MIcon from "../../assets/images/circled-m.svg";

const DashboardTasks = ({
    tasks, setTasks,
    users,
    setTask,
    setShowTask,
    selectMyTask, setSelectMyTask,
    filterDate, setFilterDate,
    isError,
    isLoading,
    isRefetching,
    rowCount,
    columnFilters, setColumnFilters,
    globalFilter, setGlobalFilter,
    sorting, setSorting,
    pagination, setPagination,
    density, setDensity,
    url
}) => {
    const { myPermissions } = useAuth();
    const windowWidth = useRef(window.innerWidth);

    const openTaskEditModal = (data) => {
        setTask(data);
        setShowTask(true);
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: 'taskName',
                id: 'TaskName',
                header: 'TASK',
                size: '300',
                Cell: ({ cell, row, table }) => (
                    <span>
                        {row?.original?.parentTask ?
                            row?.original?.parentTask?.status !== "COMPLETED" ?
                                <i
                                    className="fas fa-exclamation text-danger"
                                    style={{ cursor: 'pointer' }}
                                    title={row?.original?.parentTask?.assignedUser ?
                                        'Pre-requisite task - ' + row?.original?.parentTask?.taskName + ' needs to be completed by - ' + row?.original?.parentTask?.assignedUser?.name
                                        :
                                        'Pre-requisite task - ' + row?.original?.parentTask?.taskName + ' needs to be completed'
                                    }
                                />
                                :
                                <i
                                    className="fas fa-exclamation text-success"
                                    style={{ cursor: 'pointer' }}
                                    title={'Pre-requisite task - ' + row?.original?.parentTask?.taskName + ' has been completed.'}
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
                        <span
                            style={{ color: '#007bff', cursor: 'pointer' }}
                            onClick={() => {
                                table.resetExpanded();
                                openTaskEditModal(row.original);
                            }}
                        >
                            {cell.getValue()}
                        </span>
                    </span >
                )
            },
            {
                accessorKey: 'project.communityName',
                header: 'PROJECT',
                Cell: ({ cell, row }) => (
                    <a
                        href={`/pm/project/${row?.original?.project?.guid}/show`}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {cell.getValue()}
                    </a >
                )
            },
            {
                accessorKey: 'dueDate',
                id: 'DueDate',
                header: 'DUE DATE',
                enableGlobalFilter: false,
                Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
            },
            {
                accessorKey: 'deadline',
                id: 'Deadline',
                header: 'DEADLINE',
                enableGlobalFilter: false,
                Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
            },
            {
                // accessorKey: 'assignedUser.name',
                accessorFn: (row) => row?.assignedUser?.name ?? "",
                id: 'AssignedTo',
                header: "ASSIGNED TO"
            },
            {
                accessorKey: 'progress',
                id: 'Progress',
                header: 'PROGRESS',
                enableGlobalFilter: false,
                Cell: ({ cell, row }) => (
                    <div className="d-flex justify-content-around align-items-center">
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
                        <Tooltip
                            arrow
                            color='primary'
                            size="lg"
                            variant="soft"
                            title={((new Date(row.original?.dueDate) < new Date()) && (new Date(row.original?.deadline) >= new Date())) ?
                                <span>Overdue (but not critically due).</span>
                                :
                                (new Date(row.original?.deadline) < new Date()) ?
                                    <span>Critically due.</span>
                                    :
                                    <span>Not due yet.</span>}
                        >
                            <i
                                style={{ cursor: 'pointer' }}
                                className={`fas fa-flag ${((new Date(row.original?.dueDate) < new Date()) && (new Date(row.original?.deadline) >= new Date())) ? 'text-warning' : (new Date(row.original?.deadline) < new Date()) ? 'text-danger' : 'text-success'}`}
                            />
                        </Tooltip>
                    </div>
                )
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        ], []);

    return (
        <div className="card">
            <div className="card-header">
                <div className="row">

                    <div className="col-4">
                        <h4>Task List</h4>
                    </div>

                    <div className="col-4" style={{ zIndex: '3' }}>
                        <Select
                            options={[
                                {
                                    label: "My Tasks",
                                    value: "true"
                                },
                                {
                                    label: "All Tasks",
                                    value: "false"
                                }
                            ]}
                            value={selectMyTask}
                            onChange={(value) => setSelectMyTask(value)}
                        />
                    </div>

                    <div className="col-4" style={{ zIndex: '3' }}>
                        <Select
                            options={[
                                {
                                    label: "All Filter",
                                    value: "all"
                                },
                                {
                                    label: "Due Next 7 Days",
                                    value: "7"
                                },
                                {
                                    label: "Due Next 14 Days",
                                    value: "14"
                                },
                                {
                                    label: "Due Next 30 Days",
                                    value: "30"
                                },
                                {
                                    label: "Due Next 60 Days",
                                    value: "60"
                                },
                                {
                                    label: "Due Next 90 Days",
                                    value: "90"
                                }
                            ]}
                            value={filterDate}
                            onChange={(value) => setFilterDate(value)}
                        />
                    </div>

                </div>
            </div>

            <div className="card-body">

                {myPermissions.some(i => i.name === "ReadTask") &&
                    <MaterialReactTable
                        columns={columns}
                        data={tasks}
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
                        muiTableContainerProps={{ sx: { maxHeight: '575px' } }}
                        muiTablePaginationProps={{
                            rowsPerPageOptions: [10, 20, 50, 100]
                        }}
                        initialState={{ showColumnFilters: false }}
                        renderDetailPanel={({ row }) => (
                            <div
                                className="border border-secondary rounded p-3 center"
                                style={{ width: '80%' }}
                            >
                                <SubTask
                                    task={row.original}
                                    setTasks={setTasks}
                                    projectGuid={row.original?.project?.guid}
                                    users={users}
                                    url={url}
                                />
                            </div>
                        )}
                        manualFiltering
                        manualPagination
                        manualSorting
                        muiToolbarAlertBannerProps={
                            isError ? {
                                color: 'error',
                                children: 'Error loading data...'
                            } : undefined
                        }
                        muiSearchTextFieldProps={{
                            placeholder: 'Search by project name, task name or task owner',
                            sx: { minWidth: '420px' }
                        }}
                        onColumnFiltersChange={setColumnFilters}
                        onGlobalFilterChange={setGlobalFilter}
                        onPaginationChange={setPagination}
                        onSortingChange={setSorting}
                        onDensityChange={setDensity}
                        rowCount={rowCount}
                        state={{
                            columnFilters,
                            globalFilter,
                            isLoading,
                            pagination,
                            showAlertBanner: isError,
                            showProgressBars: isRefetching,
                            sorting,
                            density
                        }}
                    />
                }

            </div>
        </div>
    );
};

export default DashboardTasks;