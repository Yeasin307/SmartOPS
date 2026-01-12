import { useEffect, useMemo, useRef, useState } from "react";
import CircularProgress from '@mui/joy/CircularProgress';
import { Box, CircularProgress as CircularProgressIcon, IconButton, ListItemIcon, Menu, MenuItem, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import MaterialReactTable from 'material-react-table';
import { DesktopDatePicker } from "@mui/x-date-pickers";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { Delete, Edit, History } from "@mui/icons-material";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { get, put, del } from '../../../utils/httpHelper';
import useAuth from "../../../hooks/useAuth";
import TaskEdit from "../../task/TaskEdit";
import SlaHistory from "./SlaHistory";
import getProjectSla from "../../../assets/data/project/project-sla.json";

const TabPanel = ({
    createMode,
    projectGuid,
    setProject,
    sla,
    slas,
    setSlas,
    refresh,
    setRefresh,
    value,
    index,
    ...other }) => {
    const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [termName, setTermName] = useState(sla.termName);
    const [termDescription, setTermDescription] = useState(sla.termDescription);
    const [agreementSigned, setAgreementSigned] = useState(sla.agreementSigned);
    const [slaSignedDate, setSlaSignedDate] = useState(dayjs(sla.slaSignedDate).format('YYYY-MM-DD'));
    const [slaExpiryDate, setSlaExpiryDate] = useState(dayjs(sla.slaExpiryDate).format('YYYY-MM-DD'));
    const [termMonths, setTermMonths] = useState(sla.termLength % 12);
    const [termYears, setTermYears] = useState(Math.floor(sla.termLength / 12));
    const [termLength, setTermLength] = useState(sla.termLength);
    const [editable, setEditable] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const windowWidth = useRef(window.innerWidth);
    const [tasks, setTasks] = useState([]);
    const [task, setTask] = useState({});
    const [showTask, setShowTask] = useState(false);
    const [showHist, setShowHist] = useState(false);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleChange = (event, newAgreementSigned) => {
        setAgreementSigned(newAgreementSigned);
    };

    useEffect(() => {
        (async () => {
            // const res = await get(`/api/Sla/${sla.guid}`);
            setTasks(getProjectSla.data.tasks);
        })();
    }, [sla.guid]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await put(`/api/Sla/${sla?.guid}/Update`,
                {
                    agreementSigned,
                    termName,
                    termDescription,
                    slaSignedDate,
                    termLength,
                    slaExpiryDate
                });
            if (res?.success === true) {
                setLoading(false);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Sla Updated Successfully");
                setAlert(true);
                setRefresh(refresh + 1);
                const projectRes = await get(`/api/Project/${projectGuid}`);
                setProject(projectRes?.data);
            }
            else {
                setLoading(false);
                setColor("error");
                setSeverity("error");
                setAlertMessage(res?.message);
                setAlert(true);
            }
        } catch (error) {
            setLoading(false);
            setErrors(error?.response?.data?.errors);
            setColor("error");
            setSeverity("error");
            setAlertMessage(error?.response?.data?.message);
            setAlert(true);
        }
    }

    const handleDelete = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await del(`/api/Sla/${sla?.guid}/Delete`);
            if (res?.success === true) {
                setLoading(false);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Sla Deleted Successfully");
                setAlert(true);
                setRefresh(refresh + 1);
                const projectRes = await get(`/api/Project/${projectGuid}`);
                setProject(projectRes?.data);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    }

    const handleSetTermLength = (termMonths, termYears) => {
        const months = parseFloat(termMonths);
        const years = parseFloat(termYears);
        let totalMonths = 0;

        if (!isNaN(months) && !isNaN(years)) {
            totalMonths = months + (years * 12);
            setTermLength(totalMonths);
        }
        else if (!isNaN(months) && isNaN(years)) {
            totalMonths = months;
            setTermLength(totalMonths);
        }
        else if (isNaN(months) && !isNaN(years)) {
            totalMonths = years * 12;
            setTermLength(totalMonths);
        }
        else {
            setTermLength(totalMonths);
        }

        autoAssignExpiryDate(slaSignedDate, totalMonths);
    }

    const autoAssignExpiryDate = (signedDate, months) => {
        if (signedDate && months) {
            const date = new Date(signedDate);
            date.setMonth(date.getMonth() + Number(months));
            date.setDate(date.getDate() - 1);
            setSlaExpiryDate(dayjs(date).format('YYYY-MM-DD'));
        }
        else {
            setSlaExpiryDate(null);
        }
    }

    const openTaskEditModal = (data) => {
        setTask(data);
        setShowTask(true);
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: 'taskNumber',
                header: 'TASK NO',
                Cell: ({ row }) => (
                    <span>
                        {row.original.taskNumber} {" "}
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
                    </span>
                )
            },
            {
                accessorKey: 'taskName',
                header: 'TASK NAME',
                Cell: ({ cell, row }) => (
                    <Link
                        style={{ pointerEvents: 'initial' }}
                        onClick={() => openTaskEditModal(row.original)}
                    >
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
            }
        ], []);

    return (
        <>
            <div
                {...other}
                role="tabpanel"
                hidden={value !== index}
                id={`simple-tabpanel-${index}`}
                aria-labelledby={`simple-tab-${index}`}
            >
                {value === index && (
                    <Box
                        sx={{ p: 3 }}
                        hidden={!myPermissions.some(i => i.name === "ReadSla")}
                    >
                        {!createMode &&
                            <Box>

                                <Box sx={{ display: 'flex', justifyContent: 'end', marginRight: '20%' }}>
                                    <IconButton
                                        aria-label="more"
                                        id="basic-button"
                                        aria-controls={open ? 'basic-menu' : undefined}
                                        aria-haspopup="true"
                                        aria-expanded={open ? 'true' : undefined}
                                        onClick={handleClick}
                                        sx={{ backgroundColor: 'lightGray', '&:hover': { backgroundColor: 'gray' } }}
                                    >
                                        <MoreVertIcon />
                                    </IconButton>
                                    <Menu
                                        id="basic-menu"
                                        anchorEl={anchorEl}
                                        open={open}
                                        onClose={handleClose}
                                        MenuListProps={{
                                            'aria-labelledby': 'basic-button',
                                        }}
                                    >
                                        <MenuItem
                                            sx={{ m: 0 }}
                                            disabled={!sla?.isActive}
                                            onClick={() => {
                                                setEditable(!editable);
                                                handleClose()
                                            }}
                                            hidden={!myPermissions.some(i => i.name === "CreateSla")}
                                        >
                                            <ListItemIcon>
                                                <Edit color="primary" />
                                            </ListItemIcon>
                                            UPDATE
                                        </MenuItem>
                                        <MenuItem
                                            sx={{ m: 0 }}
                                            onClick={() => {
                                                setShowHist(true);
                                                handleClose()
                                            }}
                                        >
                                            <ListItemIcon>
                                                <History color="info" />
                                            </ListItemIcon>
                                            HISTORY
                                        </MenuItem>
                                        <MenuItem
                                            sx={{ m: 0 }}
                                            disabled={loading}
                                            onClick={(e) => handleDelete(e)}
                                            hidden={!myPermissions.some(i => i.name === "DeleteSla")}
                                        >
                                            <ListItemIcon>
                                                {loading ?
                                                    <CircularProgressIcon
                                                        color="warning"
                                                        size={24}
                                                    /> :
                                                    <Delete color="error" />
                                                }
                                            </ListItemIcon>
                                            {loading ? "DELETING" : " DELETE"}
                                        </MenuItem>
                                    </Menu>
                                </Box >

                                <form
                                    style={{ pointerEvents: editable ? null : 'none' }}
                                    onSubmit={handleUpdate}
                                >

                                    <div className="mt-4">
                                        <div className="row">
                                            <label className="col-4">Term Name</label>
                                            <input
                                                className="col-4"
                                                value={termName}
                                                onChange={(e) => setTermName(e.target.value)}
                                            />
                                        </div>
                                        <span className='font-italic text-danger small'>{errors?.TermName}</span>
                                    </div>

                                    <div className="mt-4">
                                        <div className="row">
                                            <label className="col-4">Agreement Signed</label>
                                            <ToggleButtonGroup
                                                size="small"
                                                color="primary"
                                                aria-label="Platform"
                                                className="col-4 pl-0 pr-0"
                                                fullWidth
                                                exclusive
                                                value={agreementSigned}
                                                onChange={handleChange}
                                            >
                                                <ToggleButton value={true}>Yes</ToggleButton>
                                                <ToggleButton value={false}>No</ToggleButton>
                                            </ToggleButtonGroup>
                                        </div>
                                        <span className='font-italic text-danger small'>{errors?.AgreementSigned}</span>
                                    </div>

                                    <div className="mt-4">
                                        <div className="row">
                                            <label className="col-4">Effective Date</label>
                                            <DesktopDatePicker
                                                className="form-control col-4 mui-datepicker-padding"
                                                format='DD MMMM YYYY'
                                                value={slaSignedDate && dayjs(slaSignedDate)}
                                                onChange={(value) => {
                                                    setSlaSignedDate(dayjs(value).format('YYYY-MM-DD'));
                                                    autoAssignExpiryDate(dayjs(value).format('YYYY-MM-DD'), termLength);
                                                }}
                                            />
                                        </div>
                                        <span className='font-italic text-danger small'>{errors?.SlaSignedDate}</span>
                                    </div>

                                    <div className="mt-4">
                                        <div className="row">
                                            <label className="col-4">Enter Term Length</label>
                                            <input
                                                className="col-1"
                                                type="number"
                                                step={1}
                                                min={0}
                                                value={termYears}
                                                onChange={(e) => {
                                                    setTermYears(e.target.value);
                                                    handleSetTermLength(termMonths, e.target.value);
                                                }}
                                            />
                                            <label className="col-1 ml-3 mt-1">Years</label>
                                            <input
                                                className="col-1"
                                                type="number"
                                                step={1}
                                                min={0}
                                                max={12}
                                                value={termMonths}
                                                onChange={(e) => {
                                                    setTermMonths(e.target.value);
                                                    handleSetTermLength(e.target.value, termYears);
                                                }}
                                            />
                                            <label className="col-1 ml-3 mt-1">Months</label>
                                        </div>
                                        <span className='font-italic text-danger small'>{errors?.TermLength}</span>
                                    </div>

                                    <div className="mt-4">
                                        <div className="row">
                                            <label className="col-4">Expiry Date</label>
                                            <DesktopDatePicker
                                                disabled
                                                className="form-control col-4 mui-datepicker-padding"
                                                format='DD MMMM YYYY'
                                                value={slaExpiryDate && dayjs(slaExpiryDate)}
                                                onChange={(value) => setSlaExpiryDate(dayjs(value).format('YYYY-MM-DD'))}
                                            />
                                        </div>
                                        <span className='font-italic text-danger small'>{errors?.SlaExpiryDate}</span>
                                    </div>

                                    <div className="mt-4">
                                        <div className="row">
                                            <label className="col-4">Term Description</label>
                                            <textarea
                                                className="col-4"
                                                value={termDescription}
                                                onChange={(e) => setTermDescription(e.target.value)}
                                            />
                                        </div>
                                        <span className='font-italic text-danger small'>{errors?.TermDescription}</span>
                                    </div>

                                    <div className="row my-4">

                                        <button
                                            type="submit"
                                            className="btn btn-success offset-7 col-1"
                                            disabled={loading || !editable}
                                        >
                                            {loading && <i className="fas fa-spinner fa-spin"></i>}
                                            {loading && <span> Updating</span>}
                                            {!loading && <span> Update</span>}
                                        </button>

                                    </div>

                                </form>

                                < MaterialReactTable
                                    columns={columns}
                                    data={tasks}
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
                                    muiTablePaginationProps={{
                                        rowsPerPageOptions: [10, 20, 50, 100]
                                    }}
                                    initialState={{
                                        density: 'compact',
                                        showColumnFilters: false,
                                        pagination: { pageSize: 10, pageIndex: 0 }
                                    }}
                                />

                                {showTask &&
                                    <TaskEdit
                                        projectGuid={projectGuid}
                                        show={showTask}
                                        setShow={setShowTask}
                                        tasks={tasks}
                                        setTasks={setTasks}
                                        content={task}
                                        slaUrl={`/api/Sla/${sla.guid}`}
                                        needle="slaTask"
                                    />}

                            </Box>
                        }
                    </Box>
                )}
            </div>
            {showHist &&
                <SlaHistory
                    showHist={showHist}
                    setShowHist={setShowHist}
                    sla={sla}
                />}
        </>
    );
};

export default TabPanel;