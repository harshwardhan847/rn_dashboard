// Login api
https://aapsuj.accevate.co/flutter-api/login.php

body:-
{
  "userid": "sandeep",
  "password": "Sandeep@2025"
}
response:-
{
    "status": true,
    "msg": "OTP sent successfully",
    "userid": 1
}


// OTP api
https://aapsuj.accevate.co/flutter-api/verify_otp.php

body:-
{
  "userid": "1",
  "otp": "123456"
}

response:-
{
    "status": true,
    "msg": "Login successful",
    "token": "ca9e838a1ad3fedfdc5d90262e6f91e4dd589329bced3e5824a5ce70a18f75cb"
}

// dashboard api
https://aapsuj.accevate.co/flutter-api/dashboard.php

