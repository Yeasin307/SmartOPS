import React from 'react';
import { IconButton, Menu, MenuItem, Typography } from '@mui/material';
import { Button, Modal } from "react-bootstrap";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DeleteIcon from '@mui/icons-material/Delete';
import HistoryIcon from '@mui/icons-material/History';
import { CheckCircle } from '@mui/icons-material';

const ProjectMilestone = ({
    date,
    setShowHist,
    historyFilterData,
    setHistoryFilterData,
    deleteMilestoneDate
}) => {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [deleteLoading, setDeleteLoading] = React.useState(false);
    const [confirmationModalOpen, setConfirmationModalOpen] = React.useState(false);
    const open = Boolean(anchorEl);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleDeleteMilestoneDate = async () => {
        setConfirmationModalOpen(false);
        setDeleteLoading(false);
        await deleteMilestoneDate();
        handleClose();
    };

    return (
        <React.Fragment>
            <IconButton
                sx={{ position: 'absolute', top: '6px', right: '0px', padding: '4px' }}
                variant="contained"
                id="demo-positioned-button"
                aria-controls={open ? 'demo-positioned-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                onClick={handleClick}
            >
                <MoreVertIcon />
            </IconButton>
            <Menu
                id="demo-positioned-menu"
                aria-labelledby="demo-positioned-button"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
            >
                <MenuItem
                    sx={{ display: deleteMilestoneDate ? 'initial' : 'none' }}
                    onClick={() => {
                        setDeleteLoading(true);
                        setConfirmationModalOpen(true);
                    }}
                    disabled={!date || deleteLoading}
                >
                    <DeleteIcon className='text-danger' /> &nbsp; Delete
                </MenuItem>
                <MenuItem
                    onClick={async () => {
                        await handleClose();
                        setHistoryFilterData(historyFilterData);
                        setShowHist(true);
                    }}
                >
                    <HistoryIcon className='text-info' /> &nbsp; History
                </MenuItem>
            </Menu>

            <Modal
                size="sm"
                show={confirmationModalOpen}
                className="my-5 py-5"
                backdrop='static'
                style={{ zIndex: '1501' }}
            >

                <Modal.Body className="text-center">
                    <Typography variant="h6">Are you sure to delete?</Typography>
                    <CheckCircle sx={{ color: '#dc3545', fontSize: '60px' }} />
                </Modal.Body>

                <Modal.Footer className="border-top-0 center mt-0 pt-0">
                    <Button
                        variant="secondary"
                        style={{ width: '100px' }}
                        onClick={() => {
                            setConfirmationModalOpen(false);
                            setDeleteLoading(false);
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        style={{ width: '100px' }}
                        onClick={handleDeleteMilestoneDate}
                    >
                        Yes
                    </Button>
                </Modal.Footer>
            </Modal>
        </React.Fragment >
    )
};

export default ProjectMilestone;