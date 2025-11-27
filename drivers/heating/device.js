'use strict';

const { Device } = require('homey');

class Heating extends Device {

  /**
   * onInit is called when the device is initialized.
   */
  async onInit() {
    this.data = this.getData();
    this.name = this.getName();
    this.setupCapabilities();
    this.log('tydom.heating.device.'+this.name+': '+this.data.id+' has been setup');
    this.refreshState();
    this.start_update_loop();
  }

  /**
   * onAdded is called when the user adds the device, called just after pairing.
   */
  async onAdded() {
    this.log('Heating device has been added');
    this.setCapabilityValue('target_temperature', 15);
    this.setCapabilityValue('measure_temperature', 15);
  }

  /**
   * onSettings is called when the user updates the device's settings.
   * @param {object} event the onSettings event data
   * @param {object} event.oldSettings The old settings object
   * @param {object} event.newSettings The new settings object
   * @param {string[]} event.changedKeys An array of keys changed since the previous version
   * @returns {Promise<string|void>} return a custom message that will be displayed
   */
  async onSettings({ oldSettings, newSettings, changedKeys }) {
    this.log('Heating device settings where changed');
  }

  /**
   * onRenamed is called when the user updates the device's name.
   * This method can be used this to synchronise the name to the device.
   * @param {string} name The new name
   */
  async onRenamed(name) {
    this.log('Heating device was renamed');
  }

  /**
   * onDeleted is called when the user deleted the device.
   */
  async onDeleted() {
    this.log('Heating device has been deleted');
  }

  start_update_loop() {
    this._timer = setInterval(() => {
        this.refreshState();
    }, 30000); //0.5 min
  }

  setupCapabilities()
  {
    this.registerCapabilityListener('target_temperature', this.onCapabilityTargetTemperature.bind(this));
    this.registerCapabilityListener('measure_temperature', this.onCapabilityMeasureTemperature.bind(this));
  }

  async refreshState()
  {
    this.log('Tydom.heating.device.'+this.name+' device state to be refreshed')
    await this.driver.refreshDeviceState(this.data.id)    
    this.log('Tydom.heating.device.'+this.name+' device state to be retrieved')
    var _newstate = await this.driver.getDeviceData(this.data.id);
    console.dir({newstate: _newstate})
    var _newSetPoint = parseFloat(_newstate.data.setpoint);
    if(this.getCapabilityValue('target_temperature')!=_newSetPoint)
    {
      console.log('setpoint changed '+_newSetPoint+', update data');
      this.setCapabilityValue('target_temperature', parseFloat(_newSetPoint));
    }
    var _newMeasuredTemp = parseFloat(_newstate.data.temperature);
    if(this.getCapabilityValue('measure_temperature')!=_newMeasuredTemp)
    {
      console.log('temperature changed '+_newMeasuredTemp+', update data');
      this.setCapabilityValue('measure_temperature', _newMeasuredTemp);
    }
  }

  async onCapabilityTargetTemperature( value, opts ) {
    console.log('Target temperature changed');
    await this.driver.setTargetTemperature(this.data.id, value);
    this.setCapabilityValue('target_temperature', value);
    //TODO: Trigger any event
  }

  async onCapabilityMeasureTemperature( value, opts ) {
    //this.setCapabilityValue('measure_temperature', value);
    //TODO: Trigger any event
    console.log('Measured temperature changed');
  }

}

module.exports = Heating;
