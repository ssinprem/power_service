#!/usr/bin/env node

import time;

const yargs = require("yargs");
const request = require("sync-request");
var colors = require('colors');
colors.enable()

const API_URL =  "http://192.168.10.50:8080/power_terminal/api/"

function print_status (ports) {
  if (typeof ports != "Object"){
    ports = JSON.parse(ports)
  }
  for ( port of ports ) {
    var text = "| SERVER "+port.server.toString().padEnd(2)
    text += "| PORT "+port.port.toString().padEnd(2)
    text += " |"+ (port.power ? " ON  ".bold.bgGreen : " OFF ".bold.bgRed)
    text += "| "+port.name.toString()
    console.log(text)
  }
}


const options = yargs
  .usage("Usage:  $0 status\n"+
        "        $0 on     -s <server> -p <port>\n"+
        "        $0 off    -s <server> -p <port>\n"+
        "        $0 reset  -s <server> -p <port>\n"+
        "        $0 rename -s <server> -p <port> -n <name>")
  .option("s", { alias: "server", describe: "server number", type: "number" })
  .option("p", { alias: "port", describe: "port number", type: "number" })
  .option("n", { alias: "name", describe: "port name", type: "string" })
  .command({
      command : 'status',
      desc : 'use to get power ports status',
      handler : (argv) => {
        var list = [1,2]
        if (argv.server) {
          list = [argv.server]
        }
        for( const [key, server] of Object.entries(list) ){
          console.log("====================  SERVER "+server+"  ====================")
          var url = API_URL+"server/get_status/"+server
          try {
            var res = request('GET',url)
            var data = res.getBody('utf8')            
            var json = JSON.parse(data)

            if (!json.length) {
              console.log( "    server is down // cannot access".bgRed)
              continue;
            }
            for(const [kp, port] of Object.entries(json)){
              var text = " "
              text += "| PORT "+port.port.toString().padEnd(2) + " "
              text += "|"+ (port.power ? " ON  ".bold.bgGreen : " OFF ".bold.bgRed)
              text += "| "+port.name.toString()
              // text = port.power ? text.black.bgGreen : text.bgRed
              console.log(text)
            }
          } catch (e) {
            console.log( "    server is down // cannot access".bgRed)
            // console.log(e)
          }
        }
      }
  })
  .command({
      command : 'on',
      desc : 'use to turn on power port',
      builder : (yargs) => {
        return yargs.required('server',true).required('port',true)
      },
      handler : (argv) => {
        var server = argv.server 
        var port = argv.port
        var url = API_URL+"server/set_power/"+server+"/"+port+"/on"
        var res = request('GET',url)
        var data = res.getBody('utf8')
        print_status(data)
      }
  })
  .command({
      command : 'off',
      desc : 'use to turn off power port',
      builder : (yargs) => {
        return yargs.required('server',true).required('port',true)
      },
      handler : (argv) => { 
        var server = argv.server 
        var port = argv.port
        var url = API_URL+"server/set_power/"+server+"/"+port+"/off"
        var res = request('GET',url)
        var data = res.getBody('utf8')
        print_status(data)
      }
  })
  .command({
      command : 'reset',
      desc : 'use to reset power port',
      builder : (yargs) => {
        return yargs.required('server',true).required('port',true)
      },
      handler : (argv) => { 
        var server = argv.server 
        var port = argv.port
        var url = API_URL+"server/set_power/"+server+"/"+port+"/off"
        var res = request('GET',url)
        var data = res.getBody('utf8')
        print_status(data)

        time.sleep(3)

        url = API_URL+"server/set_power/"+server+"/"+port+"/on"
        res = request('GET',url)
        data = res.getBody('utf8')
        print_status(data)
      }
  })
  .command({
    command : 'rename',
    desc : 'rename power port',
    builder : (yargs) => {
      return yargs.required('server',true).required('port',true).required('name',true)
    },
    handler : (argv) => { 
      var server = argv.server 
      var port = argv.port
      var name = argv.name
      var url = API_URL+"server/set_name/"+server+"/"+port+"/"+encodeURI(name)
      var res = request('GET',url)
      var data = res.getBody('utf8')
      print_status(data)
    }
  })
  .check( (argv,option) => {
    if(argv._.length < 1){
      throw new Error("Error: Not found command")
    }else if(argv._.length > 1){
      throw new Error("Error: Too much command")
    }else{
      return true
    }
  })
  .argv;
