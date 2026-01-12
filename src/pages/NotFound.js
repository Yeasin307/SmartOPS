import { Button, Box, Typography, Paper } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#f5f5f5"
      }}
    >
      <Paper
        elevation={6}
        sx={{
          maxWidth: 420,
          width: "100%",
          p: 4,
          textAlign: "center",
          borderRadius: 3,
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <ErrorOutlineIcon color="error" sx={{ fontSize: 80 }} />
        </Box>

        <Typography variant="h3" fontWeight="bold" gutterBottom>
          404
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Oops! The page you're looking for doesn't exist.
        </Typography>

        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={() => navigate("/")}
          sx={{
            py: 2,
            borderRadius: 2,
            color: 'black',
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #42a5f5, #478ed1)',
            border: '2px solid #1976d2',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            ':hover': { background: 'linear-gradient(45deg, #478ed1, #42a5f5)' }
          }}
        >
          Go to Home
        </Button>
      </Paper>
    </Box>
  );
};

export default NotFound;