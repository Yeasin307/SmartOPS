import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import MaterialReactTable from 'material-react-table';
import { ListItemIcon, MenuItem, Typography, Breadcrumbs } from '@mui/material';
import { Visibility, Edit, CheckCircle } from '@mui/icons-material';
import { Button, Modal } from "react-bootstrap";
import Moment from 'react-moment';
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { put } from "../../utils/httpHelper";
import getSlaTasks from "../../assets/data/sla-admin/sla-tasks.json";
import TaskSLACreate from "./TaskSLACreate";
import TaskSLAView from "./TaskSLAView";
import TaskSLAEdit from "./TaskSLAEdit";
import useAuth from "../../hooks/useAuth";

const TasksSLA = () => {
    const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [slas, setSlas] = useState([]);
    const [sla, setSla] = useState({});
    const [createShow, setCreateShow] = useState(false);
    const [viewShow, setViewShow] = useState(false);
    const [editShow, setEditShow] = useState(false);
    const [loader, showLoader, hideLoader] = useFullPageLoader();
    const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);

    useEffect(() => {
        let timer;
        (async () => {
            document.title = "SLA Task Admin";
            showLoader();
            // const res = await get('/api/SlaAdmin/GetAll');
            setSlas(getSlaTasks.data);
            timer = setTimeout(() => {
                hideLoader();
            }, 1000);
        })();

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const view = (row) => {
        setSla(row);
        setViewShow(true);
    }

    const edit = (row) => {
        setSla(row);
        setEditShow(true);
    }

    const changeActiveStatus = (row) => {
        setSla(row);
        setConfirmationModalOpen(true);
    }

    const handleChangeActiveStatus = () => {
        put(`/api/SlaAdmin/${sla?.guid}/UpdateStatus`, {})
            .then((res) => {
                if (res?.success === true) {
                    setConfirmationModalOpen(false);
                    setColor("info");
                    setSeverity("success");
                    setAlertMessage("Updated Status Successfully");
                    setAlert(true);
                    const updatedSlas = slas.map(sl => {
                        if (sl.guid === sla?.guid) {
                            sl.isActive = !sl.isActive;
                        }
                        return sl;
                    });
                    setSlas(updatedSlas);
                }
            })
    }

    const columns = useMemo(
        () => [
            {
                accessorKey: 'taskName',
                header: 'TASK NAME',
                size: 150,
                Cell: ({ cell }) => (cell.getValue())
            },
            {
                accessorKey: 'dueDateDays',
                header: 'DUE DATE (+Days)',
                size: 200,
                Cell: ({ row }) => (`${row.original.dueDateDays} days
          ${row.original.dueDateApproaches === "BEFORE_SIGN_OFF" ? 'before sign off'
                        : row.original.dueDateApproaches === "AFTER_SIGN_OFF" ? 'after sign off'
                            : row.original.dueDateApproaches === "BEFORE_EXPIRY" ? 'before expiry'
                                : row.original.dueDateApproaches === "AFTER_EXPIRY" ? 'after expiry'
                                    : null}`)
            },
            {
                accessorKey: 'deadlineDays',
                header: 'DEADLINE (+Days)',
                size: 200,
                Cell: ({ row }) => (`${row.original.deadlineDays} days
          ${row.original.deadlineApproaches === "BEFORE_SIGN_OFF" ? 'before sign off'
                        : row.original.deadlineApproaches === "AFTER_SIGN_OFF" ? 'after sign off'
                            : row.original.deadlineApproaches === "BEFORE_EXPIRY" ? 'before expiry'
                                : row.original.deadlineApproaches === "AFTER_EXPIRY" ? 'after expiry'
                                    : null}`)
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
                    SLA Task Admin
                </Typography>
            </Breadcrumbs>

            <div className="text-right my-2">
                <button
                    onClick={() => setCreateShow(true)}
                    className="btn btn-sm btn-primary"
                    hidden={!myPermissions.some(i => i.name === "CreateSlaAdmin")}
                >
                    <i className="fas fa fa-plus"> </i> CREATE NEW
                </button>
            </div>

            {myPermissions.some(i => i.name === "ReadSlaAdmin") &&
                <MaterialReactTable
                    columns={columns}
                    data={slas}
                    enableColumnFilterModes
                    enableColumnOrdering
                    enablePinning
                    enableRowActions
                    enableStickyHeader
                    enableStickyFooter
                    positionActionsColumn="last"
                    getRowId={(row) => row.guid}
                    muiTableContainerProps={{ sx: { maxHeight: '750px' } }}
                    muiTablePaginationProps={{
                        rowsPerPageOptions: [10, 20, 50, 100]
                    }}
                    initialState={{
                        showColumnFilters: false,
                        pagination: { pageSize: 100, pageIndex: 0 }
                    }}
                    renderDetailPanel={({ row }) => (
                        <ExpandedComponent data={row.original} />
                    )}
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
                            hidden={!myPermissions.some(i => i.name === "UpdateSlaAdmin")}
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
                            hidden={!myPermissions.some(i => i.name === "UpdateSlaAdmin")}
                        >
                            <ListItemIcon>
                                <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
                            </ListItemIcon>
                            Change Status
                        </MenuItem>
                    ]}
                />}

            {createShow &&
                <TaskSLACreate
                    show={createShow}
                    setShow={setCreateShow}
                    slas={slas}
                    setSlas={setSlas}
                />
            }

            {viewShow &&
                <TaskSLAView
                    show={viewShow}
                    setShow={setViewShow}
                    data={sla}
                />
            }

            {editShow &&
                <TaskSLAEdit
                    show={editShow}
                    setShow={setEditShow}
                    sla={sla}
                    slas={slas}
                    setSlas={setSlas}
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
                    <Typography variant="h6">Are you sure to {sla?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
                    <CheckCircle
                        sx={{ color: sla?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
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

export default TasksSLA;

const ExpandedComponent = ({ data }) => (
    <pre>
        <table className="table borderless">
            <tbody>
                <tr className='row'>
                    <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
                        <b>Parent Task</b>
                    </td>
                    <td className='col-9'>{data?.parentTask?.taskName}</td>

                </tr>
                <tr className='row'>
                    <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
                        <b>Task Description</b>
                    </td>
                    <td className="col-9">{data?.taskDescription}</td>
                </tr>
                <tr className='row'>
                    <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
                        <b>Created At</b>
                    </td>
                    <td className='col-3'>{data.createdAt && <Moment format="DD MMM YYYY H:mm:ss">{data.createdAt}</Moment>}</td>
                    <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
                        <b>Created By</b>
                    </td>
                    <td className='col-3'>{data.createdBy}</td>
                </tr>
                <tr className='row'>
                    <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
                        <b>Updated At</b>
                    </td>
                    <td className='col-3'>{data.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{data.updatedAt}</Moment>}</td>
                    <td className='col-3' style={{ backgroundColor: "#f2f2f2" }}>
                        <b>Updated By</b>
                    </td>
                    <td className='col-3'>{data.updatedBy}</td>
                </tr>
            </tbody>
        </table>
    </pre >
);