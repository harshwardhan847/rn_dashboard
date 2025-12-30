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

use token for auth in this api

response:-
{
    "status": true,
    "msg": "Dashboard access granted",
    "user": {
        "id": 1,
        "userid": "sandeep",
        "name": "Sandeep Kumar",
        "mobile": "8789913840"
    },
    "dashboard": {
        "carousel": [
            "https://aapsuj.accevate.co/flutter-api/img/banner-1.png",
            "https://aapsuj.accevate.co/flutter-api/img/banner-2.png"
        ],
        "student": {
            "Boy": 50,
            "Girl": 40
        },
        "amount": {
            "Total": 100000,
            "Paid": 80000,
            "due": 20000
        },
        "color": {
            "dynamic_color": "#66536E"
        }
    }
}




things to do:-
create a login page and use login api to login
redirect to otp page to enter otp if status is true
on otp page take user input for otp and use otp api for login and save the token for further authentication.
redirect to dashboard page if token is present
use dashboard api to show the stats of user and use dynamic color as the background color of the app it can change on every request so it should be dynamic


