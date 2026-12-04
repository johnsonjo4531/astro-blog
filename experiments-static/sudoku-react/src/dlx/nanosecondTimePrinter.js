export default function nanosecondTimePrinter (inputNanoSec) {
  var NS_TO_SEC = 1e9;
  var SEC_TO_MIN = 60;
  var MIN_TO_HR = 60;
  var nanoseconds = inputNanoSec % NS_TO_SEC;
  inputNanoSec /= NS_TO_SEC;
  inputNanoSec = Math.floor(inputNanoSec);
  var seconds = inputNanoSec % SEC_TO_MIN;
  inputNanoSec /= SEC_TO_MIN;
  inputNanoSec = Math.floor(inputNanoSec);
  var minutes = inputNanoSec % MIN_TO_HR;
  inputNanoSec /= MIN_TO_HR;
  inputNanoSec = Math.floor(inputNanoSec);
  var hours = inputNanoSec;
  var pad = (s,z)=>(""+s).padStart(z,"0")
  var pad2 = s=>pad(s,2);
  return  `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}${nanoseconds > 0 ? "."+pad(nanoseconds,9) : ""}`;
}