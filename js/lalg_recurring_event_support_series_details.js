
(function ($, Drupal, once) {
  'use strict';

  Drupal.behaviors.show_series_fields = {
    attach: function (context) {

      checkTitleDifferences();

      once('check-title-change', '#edit-field-instance-title-0-value', context)
        .forEach(function (element) {
          $(element).on('input', function () {
            checkTitleDifferences();
          });
        });
		
		const textareas = [
        {
          name: 'Instance Description',
          selector: '#edit-field-instance-description-0-value',
          seriesSelector: '.views-field-field-series-description .field-content',
          onceId: 'check-description-change',
          messageClassEqual: 'event-comparison-description-equal-message',
		  messageClassDifferent: 'event-comparison-description-different-message'
        },
        {
          name: 'Instance Booking Details',
          selector: '#edit-field-instance-booking-details-0-value',
          seriesSelector: '.views-field-field-series-booking-details .field-content',
          onceId: 'check-booking-details-change',
          messageClassEqual: 'event-comparison-booking-details-equal-message',
		  messageClassDifferent: 'event-comparison-booking-details-different-message'
        },
        {
          name: 'Instance Contact Details',
          selector: '#edit-field-instance-contact-details-0-value',
          seriesSelector: '.views-field-field-series-contact-details .field-content',
          onceId: 'check-contact-details-change',
          messageClassEqual: 'event-comparison-contact-details-equal-message',
		  messageClassDifferent: 'event-comparison-contact-details-different-message'
        }
      ];
	  
	  textareas.forEach(function (textarea) {
		  
		  once(textarea.onceId, textarea.selector, context).forEach(function (element) {
			  const editorId = element.dataset.ckeditor5Id;
			  waitForEditor(editorId, function (editor) {
				  checkTextareaDifferences(editor, element, textarea);
				  editor.model.document.on('change:data', function () {
					checkTextareaDifferences(editor, element, textarea);
				  });
			  });
		  });		  
	  });
	  
	  function checkTextareaDifferences(editor, element, textarea) {
		  $('.' + textarea.messageClassEqual).remove();
		  $('.' + textarea.messageClassDifferent).remove(); 

		  const seriesContent = cleanText($(textarea.seriesSelector).text());

		  const temp = document.createElement('div');
		  temp.innerHTML = editor.getData();
		  const instanceContent = cleanText(temp);	 	  

		  let message;
		  if (seriesContent === instanceContent) {
			  message = "<div class=" + textarea.messageClassEqual + ">This is the same as the Series text</div>";
		  } else {
			  message = "<div class=" + textarea.messageClassDifferent + ">This is different to the Series text which is: " + seriesContent + "</div>";
		  }
		  $(message).appendTo($(element).closest('.form-item'));
	  }

		function cleanText(text) {
			return $('<div>').html(text)
			.find('p, li, td, h1, h2, h3, h4, h5, h6')
			.each(function() {
				$(this).append(' ');
			})
			.end()	
			.text()
			.replace(/\u00a0/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();
		}
		
      function checkTitleDifferences() {
        $('.event-title-comparison-equal').remove();
		$('.event-title-comparison-different').remove();

        const seriesTitle = $('.views-field-field-series-title .field-content').text().trim();
        const instanceTitleObject = $('.form-item-field-instance-title-0-value');

        const instanceTitle = $('input[data-drupal-selector="edit-field-instance-title-0-value"]').val().trim();
   		
		let message;
		if (seriesTitle === instanceTitle) {
			 message = "<div class=event-title-comparison-equal>This is the same as the Series title</div>";
		} else {
			message = "<div class=event-title-comparison-different>This is different to the Series title which is: " + seriesTitle + "</div>";
		}

        instanceTitleObject.append(message);

      }



      function waitForEditor(id, callback) {

        if (!id) {
          console.error('CKEditor ID not available');
          return;
        }

        const timer = setInterval(function () {
          const editor = Drupal.CKEditor5Instances.get(id);
          if (editor) {
            clearInterval(timer);
            callback(editor);
          }
        }, 100);
      }

    }
  };

})(jQuery, Drupal, once);
