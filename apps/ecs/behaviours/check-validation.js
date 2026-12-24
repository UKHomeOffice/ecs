const validators = require('hof/controller/validation/validators');
const { formatDate } = require('hof/utilities/date');
const config = require('../../../config');

module.exports = superclass => class extends superclass {
  validateField(key, req) {
    const validationErrorFunc = (type, args) => new this.ValidationError(key, {type: type, arguments: [args]});

    if(key === 'tupe-date') {
      const DateToBeValidated = req.form.values[key];
      const startDateOfWork = req.sessionModel.get('start-work-date');
      if(!validators.after(DateToBeValidated, startDateOfWork)) {
        return validationErrorFunc('after', [formatDate(startDateOfWork, config.PRETTY_DATE_FORMAT)]);
      }
    }

    if(key === 'before-1988-worker-nationality' || key === 'worker-nationality') {
      if(req.form.values[key] === 'United Kingdom' || req.form.values[key] === 'Ireland') {
        return validationErrorFunc('excludeUkIr');
      }
    }

    if(key === 'before-1988-worker-dob') {
      const workerDob = req.form.values[key];
      if (!validators.required(workerDob)) {
        return validationErrorFunc('required');
      }
      if (!validators.date(workerDob)) {
        return validationErrorFunc('date');
      }
      if (formatDate(workerDob, 'YYYY-MM-DD') >= '1988-01-01') {
        return validationErrorFunc('afterDobYear');
      }
    }

    if(key === 'before-1988-worker-year-of-entry-to-uk') {
      if (!validators.required(req.form.values[key])) {
        return validationErrorFunc('required');
      }
      if (req.form.values[key]?.length > 4) {
        return validationErrorFunc('maxlength');
      }
      const yearOfEntry = parseInt(req.form.values[key], 10);
      if (isNaN(yearOfEntry)) {
        return validationErrorFunc('numeric');
      }
      const minYearOfEntry = Number(formatDate(undefined, 'YYYY')) - 120;
      if (yearOfEntry < minYearOfEntry) {
        return validationErrorFunc('after120Years');
      }
      if (yearOfEntry >= 1988) {
        return validationErrorFunc('after1988Years');
      }
      const workerDob = req.form.values['before-1988-worker-dob'];
      if(workerDob && yearOfEntry < Number(formatDate(workerDob, 'YYYY'))) {
        return validationErrorFunc('beforeDateOfBirth', [formatDate(workerDob, 'DD MMMM YYYY')]);
      }
    }

    if(key === 'before-1988-worker-national-insurance-number') {
      const niNumber = req.form.values[key];
      if(niNumber) {
        if(validators.url(niNumber)) {
          return validationErrorFunc('notUrl');
        }
        // eslint-disable-next-line max-len
        const NINOregex = '^(?!BG)(?!GB)(?!NK)(?!KN)(?!TN)(?!NT)(?!ZZ)(?:[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z])(?:\\s*\\d\\s*){6}([A-D]|\\s)$';
        if(!validators.regex(niNumber.toUpperCase(), NINOregex)) {
          return validationErrorFunc('niNumber');
        }
      }
    }

    if(key === 'worker-zipcode') {
      const zipCode = req.form.values[key];
      if(zipCode) {
        if(zipCode.length > 10) {
          return validationErrorFunc('maxlength');
        }
        if(validators.url(zipCode)) {
          return validationErrorFunc('notUrl');
        }
        const zipCodeRegex = '^[a-zA-Z0-9][a-zA-Z0-9\\- ]{0,10}[a-zA-Z0-9]$';
        if(!validators.regex(zipCode, zipCodeRegex)) {
          return validationErrorFunc('zipCode');
        }
      }
    }

    if(key === 'contact-telephone') {
      const phoneNumber = req.form.values[key];
      if(phoneNumber) {
        if(validators.url(phoneNumber)) {
          return validationErrorFunc('notUrl');
        }
        const phoneNumberWithoutSpace = phoneNumber.replace(/\s+/g, '').trim();
        const isValidphoneNumber = validators.regex(phoneNumberWithoutSpace, /^\(?\+?[\d()-]{8,16}$/);
        if(!isValidphoneNumber  || !validators.internationalPhoneNumber(phoneNumber)) {
          return validationErrorFunc('internationalPhoneNumber');
        }
      }
    }


    if(key === 'before-1988-employer-telephone') {
      const phoneNumber = req.form.values[key];
      if(phoneNumber) {
        if(validators.url(phoneNumber)) {
          return validationErrorFunc('notUrl');
        }
        const phoneNumberWithoutSpace = phoneNumber.replace(/\s+/g, '').trim();
        const isValidphoneNumber = validators.regex(phoneNumberWithoutSpace, /^\(?\+?[\d()-]{8,16}$/);
        if(!isValidphoneNumber  || !validators.ukPhoneNumber(phoneNumber)) {
          return validationErrorFunc('ukPhoneNumber');
        }
      }
    }

    return super.validateField(key, req);
  }
};
