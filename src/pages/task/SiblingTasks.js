import dayjs from "dayjs";
import { Link } from "react-router-dom";
import { Paper, TableContainer, Table, TableBody, TableHead, TableRow, TableCell, Typography } from '@mui/material';

const SiblingTasks = ({
    mainTask,
    siblingTasks,
    openSubTaskEditModal
}) => {

    return (
        <TableContainer component={Paper} sx={{ width: '95%', marginLeft: '24px' }}>
            <Typography
                variant='h6'
                sx={{ paddingLeft: '16px', paddingY: '4px' }}
            >
                Other subtasks for <span className="text-primary">{mainTask?.taskName}</span>
            </Typography>
            {siblingTasks?.length > 0 &&
                <Table sx={{ minWidth: 650 }} aria-label="simple table">
                    <TableHead sx={{ backgroundColor: '#f1f1f1' }}>
                        <TableRow>
                            <TableCell sx={{ paddingY: '8px' }}>Task Name</TableCell>
                            <TableCell sx={{ paddingY: '8px' }}>Assigned To</TableCell>
                            <TableCell sx={{ paddingY: '8px' }}>Due Date</TableCell>
                            <TableCell sx={{ paddingY: '8px' }}>Deadline</TableCell>
                            <TableCell sx={{ paddingY: '4px' }}>Status</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {siblingTasks?.map((row) => (
                            <TableRow
                                key={row.guid}
                                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                            >
                                <TableCell component="th" scope="row" sx={{ paddingY: '8px' }}>
                                    <Link
                                        style={{ pointerEvents: 'initial' }}
                                        onClick={() => openSubTaskEditModal(row)}
                                    >
                                        {row.taskName}
                                    </Link>
                                </TableCell>
                                <TableCell sx={{ paddingY: '8px' }}>{row?.assignedUser?.name}</TableCell>
                                <TableCell sx={{ paddingY: '8px' }}>{row.dueDate && dayjs(row.dueDate).format('DD MMMM YYYY')}</TableCell>
                                <TableCell sx={{ paddingY: '8px' }}>{row.deadline && dayjs(row.deadline).format('DD MMMM YYYY')}</TableCell>
                                <TableCell sx={{ paddingY: '4px' }}>{
                                    row.status === 'IN_PROGRESS' ? 'In Progress' :
                                        row.status === 'NOT_STARTED' ? 'Not Started' :
                                            row.status === 'COMPLETED' ? 'Completed' :
                                                row.status === 'OVERDUE' ? 'Overdue' :
                                                    row.status === 'DELAYED' ? 'Delayed' :
                                                        row.status === 'NOT_REQUIRED' ? 'Not Required' :
                                                            row.status}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>}
        </TableContainer>
    );
};

export default SiblingTasks;