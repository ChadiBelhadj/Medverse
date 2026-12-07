import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Divider,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  CircularProgress,
  useTheme,
  alpha,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
} from '@mui/material';
import {
  Send,
  SmartToy,
  Psychology,
  MedicalServices,
  PsychologyAlt,
  AutoAwesome,
  Description,
  MoreVert,
  Attachment,
  InsertPhoto,
  Mic,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
} from '@mui/icons-material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useAuth } from '../../contexts/AuthContext';

const ChatWithAI = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([
    'What are my current medications?',
    'How can I improve my cholesterol levels?',
    'What do my recent lab results mean?',
    'How can I manage my seasonal allergies?',
    'What are the side effects of my current medications?',
  ]);
  const messagesEndRef = useRef(null);
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // Simulate loading initial messages
    const fetchMessages = async () => {
      try {
        // In a real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 800));
        
        setMessages([
          {
            id: 1,
            sender: 'ai',
            content: 'Hello Omar! I\'m your medical AI assistant. How can I help you today?',
            timestamp: new Date(Date.now() - 60000).toISOString(),
          },
        ]);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching messages:', error);
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  useEffect(() => {
    // Scroll to bottom whenever messages change
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;
    
    const userMessage = {
      id: messages.length + 1,
      sender: 'user',
      content: newMessage,
      timestamp: new Date().toISOString(),
    };
    
    setMessages([...messages, userMessage]);
    setNewMessage('');
    setIsTyping(true);
    
    // Simulate AI response after a delay
    setTimeout(() => {
      generateAIResponse(newMessage);
    }, 1500);
  };

  const generateAIResponse = (userQuery) => {
    let responseContent = '';
    
    // Simple patterns to generate responses - in a real app, this would be an API call to an AI service
    if (userQuery.toLowerCase().includes('medication') || userQuery.toLowerCase().includes('medicine')) {
      responseContent = 'Based on your records, you are currently taking:\n\n• Atorvastatin 20mg (for cholesterol)\n• Loratadine 10mg (for allergies)\n• Vitamin D supplement\n\nRemember to take them as prescribed. Is there a specific medication you\'d like to know more about?';
    } else if (userQuery.toLowerCase().includes('cholesterol') || userQuery.toLowerCase().includes('lipid')) {
      responseContent = 'Your latest lipid panel from April 10, 2024 shows elevated cholesterol levels. Total cholesterol was 230 mg/dL (target: <200 mg/dL).\n\nTo improve your cholesterol levels:\n\n1. Consider a Mediterranean diet rich in olive oil, nuts, and fish\n2. Increase physical activity to 150 minutes per week\n3. Reduce saturated fats and increase fiber intake\n4. Continue taking your prescribed statin medication\n\nWould you like me to provide more specific dietary recommendations?';
    } else if (userQuery.toLowerCase().includes('lab') || userQuery.toLowerCase().includes('test') || userQuery.toLowerCase().includes('result')) {
      responseContent = 'Your recent lab results show:\n\n• Complete Blood Count (May 15, 2024): All values within normal range\n• Lipid Panel (April 10, 2024): Elevated total cholesterol and LDL\n• Vitamin D (January 5, 2024): Below optimal levels\n\nThe main concern is your cholesterol levels. Your doctor has prescribed Atorvastatin to help manage this. Would you like more information about any specific test?';
    } else if (userQuery.toLowerCase().includes('allerg')) {
      responseContent = 'For seasonal allergies, I recommend:\n\n1. Continue taking Loratadine as prescribed\n2. Keep windows closed during high pollen days\n3. Shower after spending time outdoors\n4. Use air purifiers at home\n5. Monitor pollen forecasts\n\nIf your symptoms worsen or are not controlled by your current medication, please consult with your doctor about alternative treatments.';
    } else if (userQuery.toLowerCase().includes('side effect')) {
      responseContent = 'Common side effects of your medications:\n\n• Atorvastatin: Muscle pain, digestive issues, slight risk of liver enzyme elevation\n• Loratadine: Drowsiness (less common than other antihistamines), dry mouth\n\nIf you experience severe muscle pain with Atorvastatin or any concerning symptoms, contact your doctor immediately. Most side effects are mild and temporary.';
    } else {
      responseContent = 'I understand your question about ' + userQuery.toLowerCase().split(' ').slice(0, 3).join(' ') + '...\n\nTo provide the most accurate information, I should review your medical records in more detail. I recommend discussing this with your healthcare provider during your next appointment.\n\nIs there something specific about your health you\'d like to know?';
    }
    
    const aiResponse = {
      id: messages.length + 2,
      sender: 'ai',
      content: responseContent,
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, aiResponse]);
    setIsTyping(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setNewMessage(suggestion);
    // Focus the input field
    document.getElementById('message-input').focus();
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatMessageContent = (content) => {
    // Simple formatting to handle newlines
    return content.split('\n').map((line, i) => (
      <span key={i}>
        {line}
        {i < content.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '60vh' 
      }}>
        <CircularProgress size={60} thickness={4} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Initializing AI Assistant...
        </Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            height: { md: 'calc(100vh - 180px)', xs: 'calc(100vh - 160px)' }
          }}>
            <Box sx={{ 
              p: 2, 
              borderBottom: `1px solid ${theme.palette.divider}`,
              display: 'flex',
              alignItems: 'center',
            }}>
              <Avatar 
                sx={{ 
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  mr: 1.5
                }}
              >
                <SmartToy sx={{ color: theme.palette.primary.main }} />
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight="medium">
                  Medical AI Assistant
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Powered by advanced healthcare AI
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ 
              flexGrow: 1, 
              p: 2, 
              bgcolor: alpha(theme.palette.background.default, 0.5),
              overflowY: 'auto',
            }}>
              <List sx={{ width: '100%' }}>
                {messages.map((message) => (
                  <ListItem
                    key={message.id}
                    alignItems="flex-start"
                    sx={{ 
                      mb: 2,
                      flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                    }}
                  >
                    <ListItemAvatar sx={{ minWidth: 'auto', m: message.sender === 'user' ? '0 0 0 12px' : '0 12px 0 0' }}>
                      {message.sender === 'ai' ? (
                        <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                          <PsychologyAlt />
                        </Avatar>
                      ) : (
                        <Avatar 
                          src={user?.profilePic || "https://randomuser.me/api/portraits/women/79.jpg"}
                        />
                      )}
                    </ListItemAvatar>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        maxWidth: '75%',
                        bgcolor: message.sender === 'user' ? theme.palette.primary.main : theme.palette.background.paper,
                        color: message.sender === 'user' ? 'white' : 'inherit',
                        boxShadow: message.sender === 'user' ? '0 2px 8px rgba(0,0,0,0.12)' : '0 2px 8px rgba(0,0,0,0.08)',
                      }}
                    >
                      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                        {formatMessageContent(message.content)}
                      </Typography>
                      <Typography variant="caption" color={message.sender === 'user' ? 'rgba(255,255,255,0.7)' : 'text.secondary'} sx={{ mt: 1, display: 'block', textAlign: 'right' }}>
                        {formatTimestamp(message.timestamp)}
                      </Typography>
                    </Paper>
                  </ListItem>
                ))}
                {isTyping && (
                  <ListItem alignItems="flex-start" sx={{ mb: 2 }}>
                    <ListItemAvatar sx={{ minWidth: 'auto', mr: 1.5 }}>
                      <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                        <PsychologyAlt />
                      </Avatar>
                    </ListItemAvatar>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        maxWidth: '75%',
                        bgcolor: theme.palette.background.paper,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ 
                          position: 'relative', 
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}>
                          <Typography variant="body2" color="text.secondary">AI is thinking</Typography>
                          <Box sx={{ 
                            display: 'flex', 
                            ml: 1, 
                            '& > span': {
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor: theme.palette.primary.main,
                              mx: 0.25,
                              animation: 'pulse 1.5s infinite ease-in-out',
                              '&:nth-of-type(2)': {
                                animationDelay: '0.3s',
                              },
                              '&:nth-of-type(3)': {
                                animationDelay: '0.6s',
                              },
                              '@keyframes pulse': {
                                '0%, 100%': {
                                  opacity: 0.5,
                                  transform: 'scale(0.8)'
                                },
                                '50%': {
                                  opacity: 1,
                                  transform: 'scale(1.2)'
                                }
                              }
                            }
                          }}>
                            <span />
                            <span />
                            <span />
                          </Box>
                        </Box>
                      </Box>
                    </Paper>
                  </ListItem>
                )}
                <div ref={messagesEndRef} />
              </List>
            </Box>
            
            <Box sx={{ 
              p: 2, 
              borderTop: `1px solid ${theme.palette.divider}`,
              bgcolor: theme.palette.background.paper,
            }}>
              <Box sx={{ display: 'flex', mb: 2 }}>
                <IconButton size="small" color="primary" sx={{ mr: 0.5 }}>
                  <InsertPhoto fontSize="small" />
                </IconButton>
                <IconButton size="small" color="primary" sx={{ mr: 0.5 }}>
                  <Attachment fontSize="small" />
                </IconButton>
                <IconButton size="small" color="primary" sx={{ mr: 0.5 }}>
                  <Mic fontSize="small" />
                </IconButton>
                <Box sx={{ ml: 'auto' }}>
                  <IconButton size="small" sx={{ mr: 0.5 }}>
                    <FormatBold fontSize="small" />
                  </IconButton>
                  <IconButton size="small" sx={{ mr: 0.5 }}>
                    <FormatItalic fontSize="small" />
                  </IconButton>
                  <IconButton size="small">
                    <FormatListBulleted fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
              <TextField
                id="message-input"
                fullWidth
                placeholder="Type your health question..."
                variant="outlined"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                multiline
                maxRows={4}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton 
                        color="primary" 
                        onClick={handleSendMessage}
                        disabled={newMessage.trim() === '' || isTyping}
                      >
                        <Send />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            mb: 3
          }}>
            <CardContent>
              <Typography variant="h6" fontWeight="medium" gutterBottom>
                Suggested Questions
              </Typography>
              
              <List disablePadding>
                {suggestions.map((suggestion, index) => (
                  <ListItem 
                    key={index} 
                    disableGutters
                    button
                    onClick={() => handleSuggestionClick(suggestion)}
                    sx={{ 
                      px: 1, 
                      py: 0.5, 
                      borderRadius: 2,
                      mb: 0.5,
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.1)
                      }
                    }}
                  >
                    <ListItemText 
                      primary={
                        <Typography variant="body2">
                          <AutoAwesome 
                            fontSize="small" 
                            sx={{ 
                              color: theme.palette.primary.main, 
                              mr: 1,
                              verticalAlign: 'middle',
                              fontSize: 16
                            }} 
                          />
                          {suggestion}
                        </Typography>
                      } 
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
          
          <Card sx={{ 
            borderRadius: 3, 
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          }}>
            <CardContent>
              <Typography variant="h6" fontWeight="medium" gutterBottom>
                About Medical AI
              </Typography>
              
              <Typography variant="body2" paragraph>
                Our Medical AI Assistant uses advanced natural language processing to provide personalized health information and guidance.
              </Typography>
              
              <Typography variant="body2" color="text.secondary" paragraph>
                <strong>Important Note:</strong> The AI provides general health information and is not a substitute for professional medical advice, diagnosis, or treatment.
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                AI Capabilities:
              </Typography>
              
              <List disablePadding dense>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemText 
                    primary={
                      <Typography variant="body2">
                        <CheckCircleIcon 
                          fontSize="small" 
                          sx={{ 
                            color: theme.palette.success.main, 
                            mr: 1,
                            verticalAlign: 'middle',
                            fontSize: 16
                          }} 
                        />
                        Explain medical terms and test results
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemText 
                    primary={
                      <Typography variant="body2">
                        <CheckCircleIcon 
                          fontSize="small" 
                          sx={{ 
                            color: theme.palette.success.main, 
                            mr: 1,
                            verticalAlign: 'middle',
                            fontSize: 16
                          }} 
                        />
                        Provide general health and wellness advice
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemText 
                    primary={
                      <Typography variant="body2">
                        <CheckCircleIcon 
                          fontSize="small" 
                          sx={{ 
                            color: theme.palette.success.main, 
                            mr: 1,
                            verticalAlign: 'middle',
                            fontSize: 16
                          }} 
                        />
                        Answer questions about medications
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem disableGutters sx={{ py: 0.5 }}>
                  <ListItemText 
                    primary={
                      <Typography variant="body2">
                        <CheckCircleIcon 
                          fontSize="small" 
                          sx={{ 
                            color: theme.palette.success.main, 
                            mr: 1,
                            verticalAlign: 'middle',
                            fontSize: 16
                          }} 
                        />
                        Summarize your health records
                      </Typography>
                    }
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ChatWithAI; 