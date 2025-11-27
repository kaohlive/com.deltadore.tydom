'use strict';

const { Driver } = require('homey');

class TydomApiDriver extends Driver {
   /**
   * onInit is called when the driver is initialized.
   */
  async onInit() {
  }

  async getHomeInfo()
  {
    var tydomClient = this.homey.app.getClient();
    var info = await tydomClient.homeInfo();
    return info;
  }


  async getDevicesMeta()
  {
    var tydomClient = this.homey.app.getClient();
    var devicesmetalist = await tydomClient.devicesMeta();
    const devicesmeta = await devicesmetalist.map((devicemeta) => {
           console.dir({devicemeta});
           console.log('device meta located: '+JSON.stringify(devicemeta));
           return devicemeta;
        });
    return devicesmeta;
  }

  async getDevicesCommands()
  {
    var tydomClient = this.homey.app.getClient();
    var devicescommandlist = await tydomClient.devicesCommands();
    const devicescommands = await devicescommandlist.map((devicecommands) => {
           console.dir({devicecommands});
           console.log('device commands located: '+JSON.stringify(devicecommands));
           return devicecommands;
        });
    return devicescommands;
  }

  async setTargetTemperature(deviceid, temp)
  {
    var tydomClient = this.homey.app.getClient();
    await tydomClient.devicecommand(deviceid, 'setpoint', temp);
  }

  async getDevices()
  {
    var tydomClient = this.homey.app.getClient();
    var devicelist = await tydomClient.devices();
    var devices = await devicelist.map((device) => {
        console.log('device data located: '+JSON.stringify(device));
        var setpoint = device.endpoints[0].data.filter(data => data.name == 'setpoint');
        var temp = device.endpoints[0].data.filter(data => data.name == 'temperature');
        console.dir({setpoint: setpoint[0]})
        console.dir({temp: temp[0]})
        let deviceinfo = {
            data :
            {
                id : device.endpoints[0].id
            }
        }
        console.dir({device: deviceinfo});
        return deviceinfo;
    });
    console.log ('listed: '+devices.length+' Tydom devices');
    return devices;
  }

  async refreshDeviceState(deviceid)
  {
    var tydomClient = this.homey.app.getClient();
    await tydomClient.devicerefresh(deviceid);
  }

  async getDeviceData(deviceid)
  {
    var tydomClient = this.homey.app.getClient();
    var devicestate = await tydomClient.devicedata(deviceid);
    let devicedata = {
        data :
        {
            id : devicestate.id,
            setpoint : devicestate.data.filter(data => data.name == 'setpoint')[0].value,
            temperature : devicestate.data.filter(data => data.name == 'temperature')[0].value,
        }
    }
    return devicedata;
  }

  setIfHasCapability(device, cap, value) {
    if (device.hasCapability(cap)) {
        return device.setCapabilityValue(cap, value).catch(this.error)
    } else {
        console.log('Attempt to set cap ['+cap+'] on device '+device.data.id+':'+this.data.id+' but it is not available');
    }
  }

}

module.exports = TydomApiDriver;