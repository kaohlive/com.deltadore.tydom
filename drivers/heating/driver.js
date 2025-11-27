'use strict';

const TydomDriver = require('../../api/tydom-driver');

class TydomHeating extends TydomDriver {

  /**
   * onInit is called when the driver is initialized.
   */
  async onInit() {
    this.log('Tydom.Heating has been initialized');
    //console.log(await this.getHomeInfo());
  }

  /**
   * onPairListDevices is called when a user is adding a device
   * and the 'list_devices' view is called.
   * This should return an array with the data of devices that are available for pairing.
   */
  async onPairListDevices() {
    var devices = await this.getDevices();
    return devices;
  }

}

module.exports = TydomHeating;
